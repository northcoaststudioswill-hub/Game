// ---- v3.4: minigame audio (own music per game group, a little crowd, meatier hits, an announcer) and CPU goofs ----

// --- music: five minigame themes, and the band speeds up for the final ten seconds
Object.assign(SONGS, {
  mini_ring: { bpm: 150, chords: [48, 45, 41, 43], mel: [76, 0, 79, 76, 72, 0, 74, 76, 77, 0, 76, 74, 72, 0, 69, 0, 72, 0, 76, 72, 69, 0, 72, 74, 74, 72, 71, 72, 74, 0, 79, 0],
    kick: 'x...x...', wood: '..x...x.', shake: 'x.x.x.x.', bass: 'x.xxx.x.' },
  mini_brawl: { bpm: 140, chords: [45, 45, 41, 43], mel: [69, 0, 69, 72, 0, 69, 76, 0, 74, 0, 72, 0, 69, 0, 67, 0, 69, 0, 69, 72, 0, 69, 79, 0, 77, 76, 74, 72, 74, 0, 0, 0],
    kick: 'x..xx...', wood: '....x...', shake: 'xxxxxxxx', bass: 'x.x.x.xx' },
  mini_survive: { bpm: 132, chords: [45, 41, 43, 40], mel: [81, 0, 0, 80, 81, 0, 76, 0, 77, 0, 0, 76, 74, 0, 72, 0, 76, 0, 0, 74, 72, 0, 71, 0, 69, 0, 71, 72, 74, 0, 68, 0],
    kick: 'x...x...', wood: '.x...x..', shake: '..x...x.', bass: 'xx..xx..' },
  mini_race: { bpm: 168, chords: [48, 43, 45, 41], mel: [72, 74, 76, 79, 76, 74, 72, 0, 74, 76, 79, 81, 79, 76, 74, 0, 72, 74, 76, 79, 81, 84, 81, 79, 77, 76, 74, 72, 74, 0, 72, 0],
    kick: 'x.x.x.x.', wood: '..x...x.', shake: 'xxxxxxxx', bass: 'xxxxxxxx' },
  mini_duel: { bpm: 120, chords: [45, 45, 43, 40], mel: [69, 0, 0, 76, 0, 0, 74, 72, 74, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 74, 0, 0, 72, 71, 69, 0, 0, 0, 64, 0, 0, 0],
    kick: 'x.......', wood: '..x..x..', shake: '....x...', bass: 'x..x..x.' },
});
const MINI_SONG = { fidget: 'mini_ring', soap: 'mini_ring', stapler: 'mini_ring', sling: 'mini_ring', glue: 'mini_ring',
  brawl: 'mini_brawl', mug: 'mini_brawl', joust: 'mini_brawl', fan: 'mini_brawl', shelf: 'mini_brawl',
  vacuum: 'mini_survive', avalanche: 'mini_survive', quake: 'mini_survive', homer: 'mini_survive',
  rush: 'mini_race', sumo: 'mini_race', dodge: 'mini_race', draw: 'mini_duel', tug: 'mini_duel', fence: 'mini_duel', potato: 'mini_duel' };
function miniSong(id) { MUS.rate = 1; return MINI_SONG[id] || 'mini'; }

// --- the announcer: a real voice where the browser has one, plus a little blip
let _annT = 0;
function announce(text, prio = false) {
  return;                                   // Will: "the announcer has to go" (kept as a no-op so the calls stay harmless)
  if (TEST) return;
  const now = performance.now(); if (!prio && now - _annT < 1400) return; _annT = now;
  try { if (AC) { const t = AC.currentTime; INST.box(mtof(84), t, 0.06, null, 0.25); INST.box(mtof(91), t + 0.05, 0.08, null, 0.25); } } catch (e) { }
  if (MUS.muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try { const u = new SpeechSynthesisUtterance(text); u.rate = 1.15; u.pitch = 1.35; u.volume = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
}

// --- the crowd: a tiny audience of drawer junk
function crowd(kind) {
  if (TEST || !AC || MUS.muted) return;
  const t = AC.currentTime;
  try {
    if (kind === 'ooh') { for (let i = 0; i < 4; i++) tone(rand(260, 360), 0.55, 'sine', 0.018, rand(-120, -60), i * 0.03); noise(0.5, 0.025, 700); }
    else if (kind === 'cheer') { noise(0.7, 0.05, 2200); noise(0.5, 0.03, 900, 0.05); for (let i = 0; i < 3; i++) tone(rand(1400, 2200), 0.18, 'sine', 0.015, 600, rand(0, 0.3)); }
    else if (kind === 'laugh') { for (let i = 0; i < 5; i++) { tone(rand(380, 460) - i * 12, 0.08, 'triangle', 0.025, -40, i * 0.11); noise(0.07, 0.015, 1200, i * 0.11); } }
    else if (kind === 'gasp') { noise(0.25, 0.04, 1800); tone(500, 0.2, 'sine', 0.015, 300); }
  } catch (e) { }
}
// --- meatier hits: a low thump under every hit, bigger for harder hits
function meatHit(p) {
  if (TEST || !AC) return; const k = clamp(p, 0.3, 3);
  try { INST.kick(AC.currentTime, 0.25 + 0.2 * k); noise(0.08 + 0.03 * k, 0.04 + 0.03 * k, 260); } catch (e) { }
}

// --- CPU goofs: now and then a CPU messes up in a funny way
// showing off near an edge (and slipping), whiffing at nothing, tripping while running, wasting its special
function goofTick(g, u, c, o, dt) {
  if (g.done || u.holding || u.heldBy || u.hang > 0 || u.z > 0 || u.stun > 0 || u.ko > 0 || !u.toy) return;
  u.goofT = (u.goofT == null ? rand(6, 14) : u.goofT) - dt;
  if (u.goofT > 0) return;
  u.goofT = rand(10, 20);
  const near = g.edgeDist ? g.edgeDist(u) : 999, moving = Math.hypot(u.mvx, u.mvy) > 180;
  const opts = [];
  if (near < 110 && near > 30) opts.push('showoff');
  if (moving) opts.push('trip');
  if (o.grab && !o.noPunch) opts.push('whiff');
  if (!o.noSpecial && u.spCd <= 0) opts.push('waste');
  if (!opts.length) return;
  const k = pick(opts); window.__goofs = (window.__goofs || 0) + 1;
  if (k === 'showoff') {
    // turns to the crowd for a taunt right at the edge... and sometimes slips
    emote(u.toy, 'taunt', 1.2); popText(g, u, pick(['WATCH THIS!', 'TOO EASY!', 'LOOK AT ME!']), COLORS[u.seat], 0.7);
    if (Math.random() < 0.45) { const d = outwardDir(g, u.x, u.y); if (d) { u.slipT = 0.9; u.kx += d[0] * 320; u.ky += d[1] * 320; setTimeout(() => { if (!g.done && u.out < 0) { popText(g, u, 'UH OH.', '#ffb0a0', 0.8); crowd('laugh'); } }, 350); } }
  } else if (k === 'trip') {
    u.stun = 0.7; u.knock = [u.face[0], u.face[1]]; u.kx += u.face[0] * 160; u.ky += u.face[1] * 160;
    popText(g, u, pick(['OOF!', 'WHOOPS!', 'MY FEET!']), '#ffd0d0', 0.7); sfx('thud'); crowd('laugh');
  } else if (k === 'whiff') {
    toyAct(u.toy, 'spin'); u.punchCd = 0.6; popText(g, u, 'WHIFF!', '#e9e4ff', 0.7); sfx('swing'); u.stun = 0.3; crowd('laugh');
  } else if (k === 'waste') {
    u.spCd = SPECIALS[u.char].cd * 0.6; popText(g, u, pick(['OOPS.', 'WRONG BUTTON!', 'WAS THAT IT?']), '#e9e4ff', 0.7); emote(u.toy, 'gasp', 0.6); sfx('no'); crowd('laugh');
  }
}
