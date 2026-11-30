// ---- acting: how each toy moves, idles, taunts, wins, loses, gets hit and talks ----
// Personalities come from CHARACTER-BIBLE.md. Everything here is visual or sound, except HIDDEN (small movement stats)
// and FAV_HANGOUT (a small board bonus).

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
    case 'coin': if (mv && sp > 0.5) { t.root.rotation.y += Math.PI / 2; t.wob.rotation.z += -ph * 1.6; t.rolling = true; } else t.rolling = false; break;  // rolls on its edge
    case 'clip': if (mv) { const b = Math.abs(Math.sin(ph * 0.9)); t.wob.position.y += b * 0.22; const q = 1 + (b < 0.2 ? -0.15 : 0.08); t.wob.scale.y *= q; } break;  // boing
  }
}

// --- idle routines: every few seconds a standing toy does its own little bit
const QUIRK_LEN = 2.2;
function quirkTick(t, s, dt, limp) {
  if (limp || s.moving || t.emote || t.act || s.cheer || s.carry) { t.quirkT = Math.max(t.quirkT || 0, 2); t.quirk = 0; return; }
  t.quirkT = (t.quirkT ?? rand(2, 6)) - dt;
  if (t.quirkT > 0 && !t.quirk) return;
  if (!t.quirk) t.quirk = 0.0001;
  t.quirk += dt; const k = t.quirk / QUIRK_LEN, e = Math.sin(Math.min(1, k) * Math.PI);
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
