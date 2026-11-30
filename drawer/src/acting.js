// ---- acting: how each toy moves, idles, taunts, wins, loses, gets hit and talks ----
// Personalities come from CHARACTER-BIBLE.md. Everything here is visual or sound, except HIDDEN (small movement stats)
// and FAV_HANGOUT (a small board bonus).

// --- Coin rolls like a coin: he eases onto his edge and rolls along with his arms and legs tucked into his body.
// When he stops, he finishes the turn he's on, pops back out with a stretch and lands on his feet.
// Anything that needs his hands (a punch, a grab, carrying, being held or knocked about) pops him out straight away.
function coinRoll(t, s, sp, dt) {
  const R = t.coinR || (t.coinR = { r: 0, ang: 0, on: 0, pop: 0 });
  const busy = s.board || s.air || s.punch || s.carry || s.hang || s.flail || s.cheer || s.dance || s.lose || s.limp || (t.act && t.act.kind !== 'roll') || (t.emote && t.emote.kind !== 'gasp');
  // a little patience both ways, so steering and small slow-downs don't make him flick in and out
  if (!busy && s.moving && sp > 0.4) R.on = Math.min(0.4, R.on + dt); else R.on = Math.max(-0.25, Math.min(R.on, 0) - dt);
  const want = !busy && (R.on > 0.12 || (R.r > 0.5 && R.on > -0.18)) ? 1 : 0;
  const was = R.r;
  if (busy) R.r = Math.max(0, R.r - dt * 9);                                   // hands needed now: out fast
  else R.r += (want - R.r) * Math.min(1, dt * (want ? 7 : 5));
  if (R.r < 0.01) R.r = 0;
  // rolling: the spin follows how far he travels; on the way out it finishes the turn so he ends up upright
  const TAU = Math.PI * 2;
  if (want && R.r > 0.05) R.ang += sp * dt * 11;
  else if (R.ang !== 0) { const tgt = Math.ceil(R.ang / TAU - 0.02) * TAU; R.ang = Math.min(tgt, R.ang + dt * (busy ? 30 : 12)); if (R.ang >= tgt - 1e-3) R.ang = 0; }
  if (was > 0.6 && R.r <= 0.6 && !busy) { R.pop = 0.42; }                    // popping out
  const r = R.r * R.r * (3 - 2 * R.r);
  t.root.rotation.y += Math.PI / 2 * r;                                        // turn side-on so he rolls along his edge
  t.tuck = r; t.rolling = r > 0.5;                                             // (the spin itself is put on last: coinRollFinal)
  if (R.pop > 0) {                                                              // the pop-out: a hop, arms flung out, a squash as he lands
    R.pop -= dt; const k = 1 - R.pop / 0.42;
    t.wob.position.y += Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.35;
    if (k > 0.7) { const q = 1 - Math.sin((k - 0.7) / 0.3 * Math.PI) * 0.15; t.wob.scale.y *= q; t.wob.scale.x /= Math.sqrt(q); t.wob.scale.z /= Math.sqrt(q); }
    s.cheer = true;                                                             // arms out wide
  }
}
// last thing before the body is placed: while rolling, everything else that tilts or bobs him is faded out, and he spins
// around the middle of his disc (not around his feet) with the bottom of the disc touching the floor, so the roll is steady
function coinRollFinal(t) {
  const R = t.coinR; if (!R || (R.r <= 0 && R.ang === 0)) return;
  const r = R.r * R.r * (3 - 2 * R.r), b = t.bodyBox, f = 1 - r;
  const cy = b ? (b.min.y + b.max.y) / 2 : 0.6, rad = b ? (b.max.y - b.min.y) / 2 : 0.6;
  t.wob.rotation.x *= f; t.wob.rotation.y *= f; t.wob.position.x *= f; t.wob.position.z *= f;
  t.wob.scale.set(1 + (t.wob.scale.x - 1) * f, 1 + (t.wob.scale.y - 1) * f, 1 + (t.wob.scale.z - 1) * f);
  const th = -R.ang; t.wob.rotation.z = t.wob.rotation.z * f + th;
  // spinning about the feet would swing the disc around: move it back so its centre stays put
  t.wob.position.x += cy * Math.sin(th); t.wob.position.y = t.wob.position.y * f + cy * (1 - Math.cos(th)) + (rad - cy) * r;
}
// pull a tucked toy's arms and legs into its body (called after the limbs are placed, by toyTick and by the ragdoll drawing)
const _tk = new THREE.Vector3();
function tuckLimbs(t) {
  const k = t.tuck || 0;
  if (k <= 0 && !t.tuckWas) return;                 // only toys that tuck (and once more on the way out, to put everything back)
  t.tuckWas = k > 0;
  for (const L of t.limbs) {
    _tk.copy(L.A).applyMatrix4(t.wob.matrix);
    for (const grp of [L.s1.g, L.s2.g, L.end]) {
      const base = grp.userData.bs || (grp.userData.bs = grp.scale.clone()), seg = grp !== L.end, f = Math.max(0.02, 1 - k);
      if (k <= 0) { grp.visible = true; if (seg) { grp.scale.x = base.x; grp.scale.z = base.z; } else grp.scale.copy(base); continue; }
      grp.position.lerp(_tk, k); grp.visible = k < 0.96;
      if (seg) { grp.scale.x = base.x * f; grp.scale.z = base.z * f; grp.scale.y *= f; }      // segments get their length set fresh every frame
      else grp.scale.copy(base).multiplyScalar(f);
    }
  }
}
// --- unique movement: called from toyTick after the normal pose. moving/sp from toyTick; returns nothing.
function moveStyle(t, s, sp, dt, limp) {
  if (limp) return;
  const ph = t.phase, mv = s.moving && sp > 0.1, a = T + t.seed;
  switch (t.id) {
    case 'battery': if (mv) { t.wob.rotation.x += 0.18 * sp; t.wob.rotation.z += Math.sin(ph * 2) * 0.05; } break;              // zoomies: leaning sprint
    case 'charger': if (mv) { t.wob.rotation.x += Math.max(0, Math.sin(ph)) * 0.18; t.wob.position.y -= 0.03; } break;            // plug-head bob, heavy drag
    case 'remote': if (mv) { t.wob.rotation.z *= 0.3; t.wob.rotation.x = 0.05; t.wob.position.y += Math.abs(Math.sin(ph)) * 0.03; } break;  // stiff march
    case 'earbud': { const beat = Math.abs(Math.sin(T * 7.85)); t.wob.position.y += beat * (mv ? 0.1 : 0.03); if (mv) t.wob.rotation.z += Math.sin(T * 3.9) * 0.12; break; }  // bops on a 75 bpm beat
    case 'doodle': if (mv && Math.random() < 0.25) { t.wob.rotation.z += (Math.random() - 0.5) * 0.12; t.wob.rotation.x += (Math.random() - 0.5) * 0.08; } break; // sketchy jitter
    case 'crayon': if (mv) { t.wob.rotation.z += Math.sin(ph) * 0.14; t.wob.rotation.x += 0.1; } break;                         // stubby waddle
    case 'receipt': { const k = mv ? 0.12 : 0.04; t.wob.scale.z *= 1 + Math.sin(a * 6) * k; t.wob.rotation.x += Math.sin(a * 6 + 1) * k * 0.6; break; } // paper flutter
    case 'bug': if (mv) { t.wob.position.y -= 0.06; t.wob.rotation.x = 0.04 + Math.sin(ph * 3) * 0.03; t.wob.rotation.z = Math.sin(ph * 3) * 0.03; } break;  // low fast scuttle
    case 'moth': if (mv) { t.wob.position.y += 0.2 + Math.abs(Math.sin(ph * 0.8)) * 0.18; } break;                               // flutter-hops
    case 'seed': if (mv) { t.wob.rotation.z += Math.sin(ph * 0.5) * 0.16; } break;                                               // rooted sway
    case 'coin': coinRoll(t, s, sp, dt); break;                                                                                   // rolls on its edge like a coin (below)
    case 'clip': if (mv) { const b = Math.abs(Math.sin(ph * 0.9)); t.wob.position.y += b * 0.22; const q = 1 + (b < 0.2 ? -0.15 : 0.08); t.wob.scale.y *= q; } break;  // boing
  }
}

// --- idle routines: every few seconds a standing toy does its own little bit
const QUIRK_LEN = 2.2;
function quirkTick(t, s, dt, limp) {
  if (limp || s.moving || t.emote || t.act || s.cheer || s.carry || s.fight) { t.quirkT = Math.max(t.quirkT || 0, 2); t.quirk = 0; return; }
  t.quirkT = (t.quirkT ?? rand(2, 6)) - dt;
  if (t.quirkT > 0 && !t.quirk) return;
  if (!t.quirk) { t.quirk = 0.0001; t.quirkPick = Math.floor(Math.random() * 3); }
  t.quirk += dt; const k = t.quirk / QUIRK_LEN, e = Math.sin(Math.min(1, k) * Math.PI);
  if (t.quirkPick > 0 && QUIRKS2[t.id]) { QUIRKS2[t.id][t.quirkPick - 1](t, s, e, k); if (k >= 1) { t.quirk = 0; t.quirkT = rand(5, 10); } return; }
  switch (t.id) {
    case 'battery': if (k < 0.7) t.root.rotation.y += k / 0.7 * Math.PI * 4; else { t.wob.rotation.x -= (k - 0.7) / 0.3 * 0.9; setMood(t, 'ko'); } break;   // chases its tail, flops
    case 'charger': t.wob.rotation.x += e * 0.5; s.quirkArm = 'reach'; break;                                                  // tries to plug into the floor
    case 'remote': s.quirkArm = 'point'; if (k > 0.6) t.wob.rotation.z += Math.sin(T * 40) * 0.06; break;                     // click... rattle rattle
    case 'earbud': t.wob.rotation.z += e * 0.3; if (k > 0.5) t.wob.position.y += Math.abs(Math.sin(T * 12)) * 0.12; break;     // listens, then dances
    case 'doodle': s.quirkArm = 'draw'; break;                                                                                 // draws itself in the air
    case 'crayon': t.wob.rotation.x += e * 0.35; s.quirkArm = 'colour'; break;                                                 // colours the floor
    case 'receipt': t.wob.rotation.x += e * 0.3; if (k > 0.6) setMood(t, 'shock'); break;                                     // checks the total, gasps
    case 'bug': t.wob.rotation.x += e * 0.4; t.wob.position.y -= e * 0.05; break;                                              // nibbles a crumb
    case 'moth': t.root.rotation.y += dt * 4; t.wob.position.y += e * 0.4; break;                                              // circles toward the light
    case 'seed': s.quirkArm = 'water'; t.wob.scale.y *= 1 + e * 0.08; break;                                                   // waters itself, grows a bit
    case 'coin': t.wob.position.y += e * 0.7; t.wob.rotation.y += Math.min(1, k) * Math.PI * 4; break;                         // flips itself
    case 'clip': { const q = 1 + e * 0.3; t.wob.scale.set(t.wob.scale.x / q, t.wob.scale.y * q, t.wob.scale.z); t.wob.rotation.z += e * 0.4; break; }   // bends into a shape
  }
  if (k >= 1) { t.quirk = 0; t.quirkT = rand(5, 10); }
}
// arm targets for idle routines (A = shoulder, sd = side). Returns true when it set the targets.
function quirkArm(kind, L, A, sd, tg1, tg2) {
  if (kind === 'point' && sd === 1) { tg1.set(A.x, A.y + 0.04, A.z + L.l1); tg2.set(A.x, A.y + 0.08, A.z + L.l1 + L.l2); return true; }
  if (kind === 'reach') { tg1.set(A.x + sd * 0.05, A.y - 0.15, A.z + L.l1 * 0.8); tg2.set(A.x + sd * 0.03, A.y - 0.35, A.z + L.l1 + L.l2 * 0.6); return true; }
  if (kind === 'draw' && sd === 1) { const a = T * 6; tg1.set(A.x + 0.08, A.y + 0.15, A.z + L.l1 * 0.7); tg2.set(A.x + 0.1 + Math.cos(a) * 0.12, A.y + 0.3 + Math.sin(a) * 0.12, A.z + L.l1 + 0.05); return true; }
  if (kind === 'colour' && sd === 1) { const w = Math.sin(T * 14) * 0.08; tg1.set(A.x + 0.05, A.y - 0.1, A.z + L.l1 * 0.7); tg2.set(A.x + w, A.y - 0.3, A.z + L.l1 + L.l2 * 0.5); return true; }
  if (kind === 'water' && sd === 1) { tg1.set(A.x + 0.15, A.y + 0.1, A.z + 0.05); tg2.set(A.x - 0.08, A.y + 0.42, A.z + 0.1); return true; }
  return false;
}

// --- personal taunts (D-pad right) and what they say
const TAUNT = {
  battery: { text: 'BZZT. (side-eye)', kind: 'stare' }, charger: { text: 'NEED A CHARGE?', kind: 'offer' }, remote: { text: 'CLICK. (MUTED.)', kind: 'point' },
  earbud: { text: 'VOLUME UP!', kind: 'bop' }, doodle: { text: "HERE'S YOU: (scribble)", kind: 'draw' }, crayon: { text: 'MOUSTACHE TIME', kind: 'draw' },
  receipt: { text: "HERE'S YOUR BILL.", kind: 'offer' }, bug: { text: 'SKRT SKRT.', kind: 'wiggle' }, moth: { text: '...hi.', kind: 'shy' },
  seed: { text: 'GO WATER YOURSELF.', kind: 'flick' }, coin: { text: 'ONE STAR. BRO.', kind: 'point' }, clip: { text: '?', kind: 'bend' },
};
// --- win and lose lines and poses
const WINLINE = { battery: 'MUCH VICTORY. VERY GOOD BATTERY.', charger: '100%! FOR REAL THIS TIME.', remote: 'PLAY ▶', earbud: 'ENCORE!', doodle: 'FINAL DRAFT!', crayon: 'MASTERPIECE.', receipt: 'PAID IN FULL.', bug: 'THIS IS MY DRAWER NOW.', moth: 'SO WARM. THANK YOU.', seed: 'NICE AND STEADY.', coin: 'BUILT DIFFERENT, BRO.', clip: 'ALL TOGETHER NOW!' };
const LOSELINE = { battery: '(low battery)', charger: '...0%.', remote: 'NO SIGNAL.', earbud: '(sad trombone)', doodle: 'BACK TO THE DRAWING BOARD.', crayon: 'SNAP.', receipt: 'NO RETURNS...', bug: '(waves legs)', moth: "I'M SORRY.", seed: 'NEXT TIME.', coin: '...I MEANT THAT.', clip: 'BENT. NOT BROKEN.' };
function loseTick(t) {
  const a = T * 3 + t.seed;
  switch (t.id) {
    case 'battery': t.wob.rotation.x = -1.3; setMood(t, 'ko'); break;
    case 'charger': t.wob.rotation.x = 0.5; t.wob.scale.y *= 0.9; setMood(t, 'sad'); break;
    case 'remote': t.wob.rotation.z = Math.sin(T * 50) * 0.05; setMood(t, 'ko'); break;
    case 'earbud': t.wob.rotation.x = 0.6; t.wob.position.y -= 0.05; setMood(t, 'sad'); break;
    case 'doodle': t.wob.rotation.z = Math.sin(T * 30) * 0.15; setMood(t, 'sad'); break;
    case 'crayon': t.wob.rotation.z = 0.7; setMood(t, 'shock'); break;
    case 'receipt': { const q = 0.55; t.wob.scale.set(1.3, q, 1.3); setMood(t, 'sad'); break; }
    case 'bug': t.wob.rotation.x = Math.PI * 0.9; t.wob.position.y += 0.5; break;
    case 'moth': t.wob.scale.multiplyScalar(0.8); t.wob.rotation.x = 0.4; setMood(t, 'sad'); break;
    case 'seed': t.wob.rotation.x = 0.55; t.wob.scale.y *= 0.88; setMood(t, 'sad'); break;
    case 'coin': t.root.rotation.y += a; t.wob.rotation.z = 0.5; setMood(t, 'shock'); break;
    case 'clip': t.wob.rotation.z = Math.sin(a) * 0.5; t.wob.scale.x *= 1.25; setMood(t, 'sad'); break;
  }
}
// --- each toy flinches its own way (called from toyHit)
function hitStyle(t, p) {
  t.hitFx = { t: 0, p };
}
function hitFxTick(t, dt) {
  const h = t.hitFx; if (!h) return; h.t += dt; const k = h.t / 0.35, e = Math.sin(Math.min(1, k) * Math.PI) * Math.min(1.5, h.p);
  switch (t.id) {
    case 'receipt': t.wob.scale.set(t.wob.scale.x * (1 + e * 0.3), t.wob.scale.y * (1 - e * 0.35), t.wob.scale.z * (1 + e * 0.3)); break;   // crumples
    case 'coin': t.root.rotation.y += e * Math.sin(h.t * 60) * 0.3; break;                                                                    // rings and wobbles
    case 'clip': t.wob.scale.x *= 1 + e * 0.35; t.wob.rotation.z += e * 0.3; break;                                                          // bends
    case 'bug': t.wob.scale.y *= 1 - e * 0.3; break;                                                                                         // ducks into its shell
    case 'charger': t.wob.scale.y *= 1 - e * 0.2 * Math.sin(h.t * 40); break;                                                                // cord springs
    case 'doodle': t.wob.rotation.z += (Math.random() - 0.5) * e * 0.5; break;                                                               // goes scribbly
    case 'moth': t.wob.scale.multiplyScalar(1 + e * 0.15); break;                                                                            // puffs up
    case 'earbud': t.wob.rotation.z += Math.sin(h.t * 50) * e * 0.2; break;                                                                  // record scratch
    case 'remote': t.wob.position.y += e * 0.12; break;                                                                                     // buttons pop
    case 'battery': t.wob.rotation.z += Math.sin(h.t * 80) * e * 0.12; break;                                                                // buzzes
    default: break;
  }
  if (k >= 1) t.hitFx = null;
}

// --- gibberish voices: a little babble with each toy's own pitch, wave and rhythm
const VOICE = {
  battery: [880, 'square', 0.05, 1.3], charger: [180, 'sawtooth', 0.09, 0.8], remote: [1400, 'square', 0.03, 1.6], earbud: [660, 'sine', 0.08, 1.1],
  doodle: [1000, 'triangle', 0.05, 1.4], crayon: [520, 'triangle', 0.06, 1.0], receipt: [1250, 'square', 0.035, 1.5], bug: [1800, 'square', 0.025, 2.0],
  moth: [740, 'sine', 0.1, 0.7], seed: [430, 'triangle', 0.09, 0.9], coin: [300, 'square', 0.07, 1.0], clip: [600, 'sine', 0.06, 1.2],
};
function babble(id, n = 5) {
  if (typeof AC === 'undefined' || !AC) return;
  const v = VOICE[id] || VOICE.coin; let at = 0;
  for (let i = 0; i < n; i++) { const f = v[0] * (0.8 + Math.random() * 0.5); tone(f, v[2], v[1], 0.03, (Math.random() - 0.5) * f * 0.4, at); at += v[2] / v[3] + 0.02; }
}

// --- rivalries: special lines when these two meet
const RIVALS = [
  ['charger', 'battery', 'NEED A CHARGE, BUDDY?', 'BZZT! (He loves you.)'], ['crayon', 'doodle', 'HOLD STILL, I\'M COLOURING YOU IN.', 'NOT THE FACE!'],
  ['remote', 'earbud', 'CLICK. (MUTED.)', '(muffled humming)'], ['remote', 'coin', 'I RUN THIS ROOM.', 'BRO. I RUN THIS ROOM.'],
  ['receipt', 'coin', 'YOU STILL OWE ME 9.99.', 'I\'VE GOT A GUY FOR THAT.'], ['coin', 'crayon', 'ONE STAR. NO COLOUR.', 'MASTERPIECE, ACTUALLY.'],
  ['battery', 'coin', 'BZZT. (He smells a scheme.)', 'I COULD TAKE IT. PROBABLY.'], ['seed', 'moth', 'COME SIT BY THE LIGHT.', 'SO WARM. THANK YOU.'],
  ['clip', 'charger', 'LET ME UNTANGLE THAT.', 'I HAD A SYSTEM.'], ['earbud', 'clip', 'ARE YOU MY OTHER HALF?', 'I\'M A PAPERCLIP.'],
  ['bug', 'moth', 'NAP ON MY SHELL IF YOU WANT.', '...thank you.'], ['clip', 'receipt', 'FILING YOU NOW.', 'ALPHABETICALLY, PLEASE.'],
];
function rivalLine(a, b) {
  for (const r of RIVALS) { if (r[0] === a && r[1] === b) return [r[2], r[3]]; if (r[0] === b && r[1] === a) return [r[3], r[2]]; }
  return null;
}

// --- favourite hangouts: owning yours gives +1 rent and +1 on payday, and a happy little dance when you land there
const FAV_HANGOUT = { battery: 'Battery Bar', charger: 'Rubber Band Gym', remote: 'Button Bistro', earbud: 'Tape Roll Arena', doodle: 'Bookworm Nook', crayon: 'Eraser Lounge', receipt: 'Thumbtack Tower', bug: 'Sock Lounge', moth: 'Glass Dish Diner', seed: 'Rubber Duck Spa', coin: 'Bottle Cap Club', clip: 'Thumbtack Tower' };
const isFav = (p, sp) => sp && sp.name && FAV_HANGOUT[p.char] === sp.name;

// --- hidden movement stats (not on the join screen): jump height, dash length, getting up, grab reach, turning
const HIDDEN = {
  battery: { jump: 0.9, dash: 1.15, recover: 1.3, grab: 1.0, turn: 1.2 }, charger: { jump: 0.85, dash: 0.9, recover: 0.8, grab: 1.35, turn: 0.9 },
  remote: { jump: 1.0, dash: 1.0, recover: 1.0, grab: 1.0, turn: 1.35 }, earbud: { jump: 1.3, dash: 1.05, recover: 1.1, grab: 0.9, turn: 1.1 },
  doodle: { jump: 1.15, dash: 1.0, recover: 1.0, grab: 1.0, turn: 1.4 }, crayon: { jump: 0.95, dash: 0.85, recover: 1.0, grab: 1.0, turn: 1.0 },
  receipt: { jump: 1.1, dash: 1.1, recover: 0.75, grab: 1.0, turn: 1.1 }, bug: { jump: 0.75, dash: 1.0, recover: 1.2, grab: 0.9, turn: 0.9 },
  moth: { jump: 1.35, dash: 1.1, recover: 1.0, grab: 0.85, turn: 1.0 }, seed: { jump: 0.8, dash: 0.8, recover: 1.15, grab: 1.0, turn: 0.85 },
  coin: { jump: 0.9, dash: 1.2, recover: 0.9, grab: 1.0, turn: 0.8 }, clip: { jump: 1.4, dash: 1.0, recover: 1.0, grab: 1.3, turn: 1.0 },
};

// ---- eyes with personality: eyelids (1 = wide open), how often they blink, pupil size ----
const EYEPERS = {
  battery: { lid: 1.0, blink: 0.6, pupil: 1.1 }, charger: { lid: 0.62, blink: 1.6, pupil: 0.95 }, remote: { lid: 0.7, blink: 1.8, pupil: 0.85 },
  earbud: { lid: 1.05, blink: 1.0, pupil: 1.15 }, doodle: { lid: 1.0, blink: 0.8, pupil: 0.9 }, crayon: { lid: 0.92, blink: 1.0, pupil: 1.0 },
  receipt: { lid: 0.95, blink: 0.7, pupil: 0.8 }, bug: { lid: 0.9, blink: 2.2, pupil: 1.2 }, moth: { lid: 0.75, blink: 1.3, pupil: 1.25 },
  seed: { lid: 0.88, blink: 1.2, pupil: 1.05 }, coin: { lid: 0.8, blink: 1.4, pupil: 0.9 }, clip: { lid: 1.05, blink: 0.9, pupil: 1.1 },
};

// ---- catchphrases (from CHARACTER-BIBLE.md): said in speech bubbles with the toy's babble voice ----
const CATCH = {
  battery: ['BZZT. (He believes in you.)', 'BZZT?! (SQUIRREL?!)', 'BZZT BZZT. (Snack time?)'],
  charger: ['PLUG IN, BUDDY.', '100%! ...ISH.', 'LOW BATTERY? I GOT YOU.', 'STILL GOT IT.'],
  remote: ['CLICK. (MUTE.)', 'NEXT CHANNEL.', 'WHO TOOK THE BATTERIES?', 'SEEN IT.'],
  earbud: ['HAVE YOU SEEN MY OTHER HALF?', 'SHH. LISTENING.', 'THIS ONE\'S A BANGER.', '♪ hmm hm hmm ♪'],
  doodle: ["I'M A ROUGH DRAFT!", 'LET ME SKETCH THIS OUT.', 'WAIT, I CAN FIX IT.'],
  crayon: ['STAY IN THE LINES? NO.', 'STILL GOT SOME COLOUR LEFT.', 'MASTERPIECE.'],
  receipt: ["IT'S ALL ON RECORD.", 'NO RETURNS.', 'TOTAL: 9.99.', "I'LL ITEMIZE THAT."],
  bug: ['SKRT.', 'CRUMB!', "I'VE SURVIVED WORSE.", 'THIS IS MY DRAWER NOW.'],
  moth: ['SO WARM...', 'THE LIGHT. THE LIGHT!', "I'M SORRY, LITTLE KEEPER.", '...hi.'],
  seed: ['A SLOW DAY IS STILL A GOOD DAY.', 'NICE AND STEADY.', 'BRING ME BACK A STORY.'],
  coin: ['BRO.', "I'VE GOT A GUY. THE GUY IS ME.", 'BUILT DIFFERENT.', 'READ MY REVIEWS: ALL TERRIBLE.'],
  clip: ["I'LL HOLD THAT.", 'BENT, NOT BROKEN.', 'LET ME FIX THAT.', 'ALL TOGETHER NOW!'],
};
const SLEEPY = { charger: 9, moth: 10, seed: 16, remote: 14, coin: 18 };   // seconds standing still before they nod off

// ---- little personal effects that float around each toy (sprites in the toy's own space) ----
const _auraTex = {};
function auraTex(kind) {
  if (_auraTex[kind]) return _auraTex[kind];
  const draw = {
    spark: (x, w) => { x.strokeStyle = '#fff6a0'; x.lineWidth = 7; x.beginPath(); x.moveTo(10, 32); x.lineTo(28, 24); x.lineTo(24, 40); x.lineTo(54, 30); x.stroke(); },
    note: (x) => { x.fillStyle = '#c9a8ff'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♪', 32, 34); },
    dust: (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 28); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); },
    glint: (x) => { x.fillStyle = '#fffbe6'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 30; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); },
    wax: (x) => { x.fillStyle = pick(['#f07a20', '#e8473f', '#3d7be0', '#3fb35a', '#f2c230']); x.beginPath(); x.arc(32, 32, 16, 0, 7); x.fill(); },
    leaf: (x) => { x.fillStyle = '#7dde7a'; x.beginPath(); x.ellipse(32, 32, 24, 12, 0.6, 0, 7); x.fill(); },
    zzz: (x) => { x.fillStyle = '#e9e4ff'; x.font = 'bold 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Z', 32, 34); },
    ink: (x) => { x.fillStyle = '#5a6a8a'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 32, 34); },
    crumb: (x) => { x.fillStyle = '#d9a45a'; x.fillRect(20, 22, 22, 18); },
    line: (x) => { x.strokeStyle = '#2a55d0'; x.lineWidth = 5; x.beginPath(); x.moveTo(6, 40); x.quadraticCurveTo(32, 6, 58, 36); x.stroke(); },
    led: (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); },
  }[kind];
  _auraTex[kind] = canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); draw(x, w, h); });
  return _auraTex[kind];
}
function auraSprite(t, kind, size, col) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: auraTex(kind), transparent: true, depthWrite: false, color: col || '#ffffff' }));
  m.scale.setScalar(size); t.root.add(m); return m;
}
// what each toy gives off, and when: [kind, size, per second while moving, per second while idle, per second when happy]
const AURA = {
  battery: ['spark', 0.22, 6, 0.6, 5], charger: null, remote: null, earbud: ['note', 0.3, 2.5, 1.4, 3], doodle: ['line', 0.3, 3, 0.4, 1],
  crayon: ['wax', 0.1, 5, 0, 1], receipt: ['ink', 0.2, 0, 0.3, 2], bug: ['crumb', 0.08, 2, 0.3, 0], moth: ['dust', 0.16, 6, 2, 2],
  seed: ['leaf', 0.16, 0.6, 0.5, 3], coin: ['glint', 0.32, 0.5, 0.4, 2], clip: ['glint', 0.22, 0.5, 0.4, 1.5],
};
function auraTick(t, s, dt) {
  if (!t.aura) {
    t.aura = { bits: [], acc: 0, still: 0 };
    if (t.id === 'charger') { t.aura.led = auraSprite(t, 'led', 0.22, '#7dff8a'); t.aura.led.position.set(0, (HEADTOP[t.id] || 1.2) - 0.05, 0.25); }
    if (t.id === 'remote') { t.aura.led = auraSprite(t, 'led', 0.2, '#ff3a2a'); t.aura.led.position.set(0, (HEADTOP[t.id] || 1.3) - 0.12, 0.18); }
  }
  const A = t.aura, cfg = AURA[t.id], happy = ['big', 'cat'].includes(t.mood);
  // standing still a long time: the sleepy ones nod off
  A.still = s.moving || t.act || t.emote ? 0 : A.still + dt;
  const sleepy = SLEEPY[t.id] && A.still > SLEEPY[t.id] && !s.limp;
  A.sleepy = sleepy;   // the nodding-off lean is applied in toyTick before the limbs (see sleepLean)
  if (sleepy) { setMood(t, 'ko'); if (Math.random() < dt * 0.9) spawnBit(t, 'zzz', 0.26, 0.6, 1.8); }
  if (A.led) { // the charger's light and the remote's IR blink with its mood
    const col = t.id === 'charger' ? (t.mood === 'sad' || t.mood === 'ko' ? '#ff5a4d' : happy ? '#7dff8a' : '#ffc040') : '#ff3a2a';
    A.led.material.color.set(col);
    A.led.material.opacity = t.id === 'remote' ? ((t.act || s.quirkArm === 'point') && Math.sin(T * 40) > 0 ? 1 : 0.15) : sleepy ? 0.2 + Math.abs(Math.sin(T * 1.5)) * 0.6 : 0.95;
  }
  if (cfg && !sleepy) {
    const rate = s.moving ? cfg[2] : happy ? cfg[4] : cfg[3];
    A.acc += dt * rate; while (A.acc >= 1) { A.acc -= 1; spawnBit(t, cfg[0], cfg[1], s.moving ? 0.25 : 0.5, 1.0); }
  }
  for (const b of A.bits) {
    b.t += dt; const k = b.t / b.life;
    b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    if (b.kind === 'wax' || b.kind === 'crumb') b.vy -= 4 * dt;
    if (b.kind === 'dust') { b.m.position.x += Math.cos(T * 3 + b.ph) * dt * 0.4; b.m.position.z += Math.sin(T * 3 + b.ph) * dt * 0.4; }
    b.m.material.opacity = k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8;
    if (b.kind === 'glint') b.m.material.rotation += dt * 3;
  }
  for (const b of A.bits) if (b.t >= b.life) { t.root.remove(b.m); b.m.material.dispose(); }
  A.bits = A.bits.filter(b => b.t < b.life);
}
function spawnBit(t, kind, size, rise, life) {
  if (!t.aura || t.aura.bits.length > 14) return;
  const top = HEADTOP[t.id] || 1.2, m = auraSprite(t, kind, size);
  const fromFeet = kind === 'wax' || kind === 'crumb';
  m.position.set(rand(-0.35, 0.35), fromFeet ? 0.15 : top * rand(0.5, 1.05), rand(-0.2, 0.35));
  const b = { m, kind, t: 0, life: life * rand(0.7, 1.2), vx: rand(-0.2, 0.2), vy: kind === 'zzz' ? 0.45 : fromFeet ? rand(0.3, 0.8) : rise * rand(0.5, 1.3), vz: rand(-0.1, 0.1), ph: rand(0, 6) };
  if (kind === 'zzz') { m.position.set(0.25, top + 0.1, 0.1); b.vx = 0.18; }
  m.material.opacity = 0; t.aura.bits.push(b);
}

// ---- more idle routines: every toy now has three, picked at random ----
const QUIRKS2 = {
  battery: [(t, s, e) => { t.wob.rotation.x += 0.2 * e; setMood(t, 'grit'); t.glance = [0, 0]; },                                                   // the long side-eye
            (t, s, e, k) => { t.wob.position.y -= 0.1 * e; setMood(t, k < 0.8 ? 'ko' : 'shock'); if (k > 0.8) t.wob.position.y += Math.abs(Math.sin(T * 30)) * 0.15; }],   // power nap, jolts awake
  charger: [(t, s, e) => { t.wob.scale.y *= 1 + e * 0.12; setMood(t, e > 0.5 ? 'shock' : 'happy'); s.cheer = e > 0.3; },                            // huge yawn and stretch
            (t, s, e, k) => { t.root.rotation.y += Math.sin(k * Math.PI * 6) * 0.3 * e; t.wob.rotation.z += Math.sin(T * 20) * 0.05 * e; }],          // untangles its cord
  remote: [(t, s, e) => { t.wob.rotation.z += Math.sin(T * 45) * 0.12 * e; setMood(t, 'shock'); },                                                  // shakes its batteries back in
           (t, s, e, k) => { t.wob.position.y -= 0.06 * e; setMood(t, 'sad'); t.glance = [Math.sin(k * 8), 0]; }],                                   // bored sigh, looks around
  earbud: [(t, s, e, k) => { t.root.rotation.y += Math.sin(k * Math.PI * 4) * 0.8 * e; setMood(t, 'shock'); t.glance = [Math.sin(k * 12), 0.3]; },   // looks for its other half
           (t, s, e) => { t.wob.position.y += Math.sin(T * 5) * 0.04 * e; setMood(t, 'cat'); if (Math.random() < 0.08) spawnBit(t, 'note', 0.3, 0.6, 1); }],   // hums with its eyes shut
  doodle: [(t, s, e) => { t.root.visible = true; t.wob.scale.x *= 1 + Math.sin(T * 40) * 0.08 * e; t.wob.scale.y *= 1 - Math.sin(T * 40) * 0.08 * e; },  // flickers like an eraser is near
           (t, s, e) => { t.wob.scale.y *= 1 + e * 0.35; t.wob.scale.x *= 1 - e * 0.15; s.cheer = e > 0.4; }],                                      // stretches like rubber
  crayon: [(t, s, e) => { t.wob.rotation.x -= 0.25 * e; setMood(t, 'big'); },                                                                       // steps back to admire its work
           (t, s, e, k) => { t.wob.rotation.x += 0.3 * e; setMood(t, k < 0.6 ? 'sad' : 'happy'); }],                                                 // looks down at how short it is, shrugs
  receipt: [(t, s, e) => { t.wob.rotation.x += 0.6 * e; t.wob.scale.y *= 1 - 0.25 * e; },                                                          // curls up
            (t, s, e) => { t.wob.rotation.z += Math.sin(T * 7) * 0.2 * e; setMood(t, 'shock'); }],                                                  // a breeze! it flutters
  bug: [(t, s, e) => { s.quirkArm = 'water'; if (Math.random() < 0.05) spawnBit(t, 'glint', 0.25, 0.2, 0.6); },                                      // polishes its shell
        (t, s, e, k) => { t.root.rotation.y += Math.sin(k * Math.PI * 4) * 0.5 * e; t.glance = [Math.sin(k * 10), 0.4]; }],                          // scans with its antennae
  moth: [(t, s, e) => { t.wob.rotation.x += 0.3 * e; setMood(t, 'cat'); },                                                                          // hides shyly behind its wings
         (t, s, e) => { t.wob.position.y -= 0.12 * e; setMood(t, 'ko'); if (Math.random() < 0.05) spawnBit(t, 'zzz', 0.24, 0.5, 1.5); }],             // dozes
  seed: [(t, s, e) => { t.wob.scale.y *= 1 + e * 0.15; s.cheer = true; setMood(t, 'big'); },                                                         // stretches up to the light
         (t, s, e) => { t.wob.rotation.z += Math.sin(T * 9) * 0.2 * e; if (Math.random() < 0.1) spawnBit(t, 'leaf', 0.16, 0.5, 1); }],             // waves its leaves
  coin: [(t, s, e, k) => { t.wob.position.y += Math.abs(Math.sin(k * Math.PI * 6)) * 0.08; t.root.rotation.y += Math.sin(k * Math.PI * 3) * 0.4; setMood(t, 'big'); },   // struts
         (t, s, e) => { if (Math.random() < 0.15) spawnBit(t, 'glint', 0.35, 0.2, 0.5); setMood(t, 'cat'); s.quirkArm = 'water'; }],                 // polishes itself
  clip: [(t, s, e) => { s.quirkArm = 'point'; t.wob.rotation.z += 0.1 * e; },                                                                        // holds up a hand for a high-five... waits
         (t, s, e) => { const q = 1 + Math.sin(T * 60) * 0.05 * e; t.wob.scale.y *= q; t.wob.scale.x /= q; }],                                        // twangs like a spring
};

// ---- speech bubbles: a toy says a line, with its babble voice ----
function bubbleDraw(x, y, text, col) {
  ctx.font = `bold ${fsz(15)}px ${FONT}`; const w = Math.min(UPRIGHT ? 420 : 320, ctx.measureText(text).width + 22), h = UPRIGHT ? 38 : 30;
  ctx.save(); ctx.fillStyle = 'rgba(255,250,238,0.96)'; ctx.strokeStyle = col || '#2a1d14'; ctx.lineWidth = 3;
  rr(x - w / 2, y - h, w, h, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 7, y - 1); ctx.lineTo(x, y + 10); ctx.lineTo(x + 7, y - 1); ctx.closePath(); ctx.fillStyle = 'rgba(255,250,238,0.96)'; ctx.fill();
  ctx.restore(); txt(text, x, y - h / 2, 15, '#2a1d14', 'center', 0);
}
