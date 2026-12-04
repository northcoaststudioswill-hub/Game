// ---- who each toy is: four traits, a fight special (RB), a board perk, and how it moves ----
// Traits are 1..5 and every toy's four add up to 12, so nobody is better overall, just different.
//   Speed  : how fast you run in minigames
//   Power  : how hard your punches, kicks, throws and specials shove
//   Weight : how little you get knocked around (and how far you fly when thrown)
//   Grip   : how long you hang on ledges, and how hard your grabs are to wriggle out of
const TRAIT_NAMES = ['Speed', 'Power', 'Weight', 'Grip'];
const TRAITS = {
  battery: [4, 3, 3, 2], charger: [2, 4, 4, 2], remote: [3, 3, 3, 3], earbud: [5, 2, 2, 3],
  doodle: [4, 2, 2, 4], crayon: [3, 4, 3, 2], receipt: [4, 3, 1, 4], bug: [2, 3, 5, 2],
  moth: [5, 2, 1, 4], seed: [1, 3, 4, 4], coin: [2, 5, 4, 1], clip: [3, 2, 2, 5],
};
function traitMods(id) {
  const [s, p, w, g] = TRAITS[id] || [3, 3, 3, 3];
  return { spd: 1 + (s - 3) * 0.07, pow: 1 + (p - 3) * 0.12, kb: 1 - (w - 3) * 0.11, hang: 1 + (g - 3) * 0.22, hold: g - 3 };
}
const SPECIALS = {
  battery: { name: 'ZAP', desc: 'shock everyone close by', cd: 7 },
  charger: { name: 'CORD LASSO', desc: 'yank someone over to you', cd: 7 },
  remote: { name: 'PAUSE', desc: 'freeze the nearest toy', cd: 8 },
  earbud: { name: 'SOUNDWAVE', desc: 'blast a cone in front', cd: 7 },
  doodle: { name: 'ERASE', desc: 'blink a short hop forward', cd: 5 },
  crayon: { name: 'SCRIBBLE', desc: 'leave a slippery trail', cd: 8 },
  receipt: { name: 'PAPERCUT', desc: 'spin and slice all around', cd: 6 },
  bug: { name: 'ROLL UP', desc: 'armored roll, bowls toys over', cd: 7 },
  moth: { name: 'FLUTTER', desc: 'float up out of reach', cd: 6 },
  seed: { name: 'ROOT', desc: "plant yourself, can't be moved", cd: 11 },   // v4.12 balance: was 8 (Seed won 47% of CPU rounds)
  coin: { name: 'COIN TOSS', desc: 'flip the toy in front sky-high', cd: 7 },
  clip: { name: 'SPRING', desc: 'big bounce, lands with a boom', cd: 6 },
};
const PERKS = {
  battery: { name: 'Quick Charge', desc: '+1 step on any turn you pass payday' },
  charger: { name: 'Fast Charge', desc: '+1 coin every round' },
  remote: { name: 'Rewind', desc: 'each hand, your first 4, 5 or 6 card comes back' },
  earbud: { name: 'Eavesdrop', desc: '+2 coins whenever anyone duels' },
  doodle: { name: 'Redraw', desc: '-3 spaces and hazards give you +1 instead' },
  crayon: { name: 'Pick a Color', desc: 'Junk Piles show 2, you pick one' },
  receipt: { name: 'Coupon', desc: 'tricks cost 2 less' },
  bug: { name: 'Hard Shell', desc: 'the Drawer Slam does nothing to you' },
  moth: { name: 'Light Flier', desc: 'needs 1 fewer fan for the way out' },
  seed: { name: 'Grower', desc: '+1 free fan when you buy at a Fan Booth' },
  coin: { name: 'Interest', desc: '+3 spaces give you +4' },
  clip: { name: 'Connector', desc: 'crew costs 5, not 10, and pays 1 more each round' },
};
const hasPerk = (p, id) => p && p.char === id;

// ---- personal movement: each toy walks and idles its own way ----
// walk: bounce (hop height), waddle (side rock), lean (forward lean). idle: a little loop it does while standing.
const GAIT = {
  battery: { bounce: 0.05, waddle: 0.04, lean: 0.2, idle: 'buzz' }, charger: { bounce: 0.02, waddle: 0.16, lean: 0.12, idle: 'sway' },
  remote: { bounce: 0.03, waddle: 0.07, lean: 0.14, idle: 'tap' }, earbud: { bounce: 0.09, waddle: 0.03, lean: 0.16, idle: 'groove' },
  doodle: { bounce: 0.06, waddle: 0.12, lean: 0.1, idle: 'wiggle' }, crayon: { bounce: 0.03, waddle: 0.06, lean: 0.24, idle: 'lean' },
  receipt: { bounce: 0.07, waddle: 0.1, lean: 0.14, idle: 'flutter' }, bug: { bounce: 0.01, waddle: 0.05, lean: 0.08, idle: 'twitch' },
  moth: { bounce: 0.12, waddle: 0.02, lean: 0.18, idle: 'hover' }, seed: { bounce: 0.02, waddle: 0.14, lean: 0.06, idle: 'breathe' },
  coin: { bounce: 0.04, waddle: 0.09, lean: 0.1, idle: 'wobble' }, clip: { bounce: 0.14, waddle: 0.03, lean: 0.12, idle: 'boing' },
};
// returns [extra tilt x (forward), extra tilt z (side), lift y, extra yaw] for this frame
function gaitPose(t, moving, sp) {
  const gt = GAIT[t.id]; if (!gt) return [0, 0, 0, 0];
  if (moving) {
    const ph = t.phase;
    return [gt.lean * sp - 0.16 * sp, Math.sin(ph) * gt.waddle * sp, Math.abs(Math.sin(ph)) * gt.bounce * sp, 0];
  }
  const a = T + t.seed;
  switch (gt.idle) {
    case 'buzz': return [0, (Math.random() - 0.5) * 0.03, 0, 0];
    case 'sway': return [0, Math.sin(a * 1.4) * 0.08, 0, 0];
    case 'tap': return [Math.max(0, Math.sin(a * 5)) * 0.06 * (Math.sin(a * 0.7) > 0.3 ? 1 : 0), 0, 0, 0];
    case 'groove': return [Math.abs(Math.sin(a * 4.2)) * 0.12, 0, Math.abs(Math.sin(a * 4.2)) * 0.03, Math.sin(a * 2.1) * 0.15];
    case 'wiggle': return [0, Math.sin(a * 7) * 0.05, 0, Math.sin(a * 3.5) * 0.1];
    case 'lean': return [0, 0.09 + Math.sin(a * 0.8) * 0.03, 0, 0];
    case 'flutter': return [Math.sin(a * 9) * 0.03, Math.sin(a * 6.3) * 0.04, 0, 0];
    case 'twitch': return [0, 0, 0, (Math.sin(a * 0.9) > 0.85 ? Math.sin(a * 40) * 0.12 : 0)];
    case 'hover': return [0, 0, 0.07 + Math.sin(a * 2.4) * 0.07, 0];
    case 'breathe': return [Math.sin(a * 1.6) * 0.03, 0, 0, 0];
    case 'wobble': return [Math.cos(a * 3) * 0.07, Math.sin(a * 3) * 0.07, 0, 0];
    case 'boing': return [0, 0, Math.abs(Math.sin(a * 3.2)) * 0.06, 0];
  }
  return [0, 0, 0, 0];
}

// ---- one-off moves: attacks (wind-up then follow-through) and emotes ----
const ACT_LEN = { punch: 0.3, throw: 0.4, spin: 0.45, slam: 0.35, roll: 1.0, lunge: 0.3, whip: 0.42, headbutt: 0.36, chop: 0.48, clap: 0.34, stretch: 0.36, spinhalf: 0.28, getup: 0.6,
  // the signature attacks: each toy hits with its whole body, so it's easy to see who's swinging
  zapdash: 0.3, cordspin: 0.4, peck: 0.24, bassdrop: 0.4, scribble: 0.36, tippoke: 0.32, papercut: 0.3, shellram: 0.42, flaphop: 0.36, sproutnod: 0.36, coinflip: 0.5, springjab: 0.36 };
function toyAct(t, kind) { if (!t) return; t.act = { kind, t: 0, d: ACT_LEN[kind] || 0.3 }; if (kind === 'punch' || kind === 'chop' || kind === 'lunge') t.punchSide = -(t.punchSide || 1); }
const EMOTES = { u: 'wave', r: 'taunt', dn: 'sulk', l: 'dance' };
const EMOTE_TEXT = { wave: 'HI!', taunt: 'HA-HA!', sulk: 'HMPH.', dance: '♪ ♪', cheer: 'YES!', gasp: '!!' };
const EMOTE_MOOD = { wave: 'happy', taunt: 'big', sulk: 'sad', dance: 'big', cheer: 'big', gasp: 'shock' };
function emote(t, kind, dur = 1.1) { if (t) t.emote = { kind, t: 0, d: dur }; }
// whole-body signature attacks. k: 0..1 through the move; the hit lands early (about a quarter in), so the
// wind-up is tiny and the follow-through is big. +z is forward (where the toy faces).
const _e = k => Math.sin(Math.min(1, k) * Math.PI);                  // 0 -> 1 -> 0
const _strike = k => k < 0.22 ? k / 0.22 : Math.max(0, 1 - (k - 0.22) / 0.78) ** 1.5;   // snaps out, eases back
const ATK_POSE = {
  zapdash: (t, k) => { const s = _strike(k); t.wob.position.z += s * 0.55; t.wob.rotation.x += s * 0.45; if (k > 0.15 && k < 0.6) { t.wob.position.x += Math.sin(k * 90) * 0.04; t.wob.rotation.z += Math.sin(k * 70) * 0.12; } },   // electric body-check
  cordspin: (t, k) => { t.root.rotation.y += Math.min(1, k * 1.4) * Math.PI * 2; t.wob.rotation.z += _e(k) * 0.25; t.wob.position.y += _e(k) * 0.08; },  // spins on the spot, cord whipping round
  peck: (t, k) => { const s = Math.abs(Math.sin(k * Math.PI * 3)); t.wob.rotation.x += s * 0.6; t.wob.position.z += s * 0.25; },                 // three quick button-presses with its whole body
  bassdrop: (t, k) => { if (k < 0.45) { t.wob.position.y += Math.sin(k / 0.45 * Math.PI / 2) * 0.55; t.wob.rotation.x -= 0.25 * k / 0.45; } else { const q = Math.max(0, 1 - (k - 0.45) / 0.25); t.wob.position.y += q * 0.55; if (k < 0.85) { const sq = 0.7 + 0.3 * Math.min(1, (k - 0.7) / 0.15 + 1 - Math.min(1, (k - 0.45) / 0.25)); t.wob.scale.y *= sq; t.wob.scale.x /= Math.sqrt(sq); t.wob.scale.z /= Math.sqrt(sq); } t.wob.position.z += 0.25 * (1 - q); } },   // hops up and slams down
  scribble: (t, k) => { t.root.rotation.y += Math.sin(k * Math.PI * 4) * 1.1 * (1 - k * 0.6); t.wob.rotation.z += Math.sin(k * Math.PI * 6) * 0.2; t.wob.position.z += _e(k) * 0.15; },   // a wild scribbly swipe side to side
  tippoke: (t, k) => { const s = _strike(k); t.wob.rotation.x += s * 1.25; t.wob.position.z += s * 0.7; t.wob.position.y += s * 0.15; },              // tips over and jabs its point at them
  papercut: (t, k) => { t.root.rotation.y += Math.min(1, k * 1.25) * Math.PI * 4; t.wob.position.y += _e(k) * 0.25; t.wob.scale.x *= 1 + _e(k) * 0.35; t.wob.scale.z *= 1 - _e(k) * 0.3; t.wob.position.z += _e(k) * 0.2; },   // spins like a blade: paper cut
  shellram: (t, k) => { const s = _strike(k); t.wob.rotation.x += s * 0.95; t.wob.position.z += s * 0.6; t.wob.position.y -= s * 0.08; },            // ducks its shell and rams
  flaphop: (t, k) => { t.wob.position.y += _e(k) * 0.5; t.wob.position.z += _e(k) * 0.3; t.wob.rotation.x += _e(k) * 0.35; if (t.wings) t.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(k * Math.PI * 4) * 1.3)); },   // a big flapping hop at them
  sproutnod: (t, k) => { const s = _strike(k); t.wob.rotation.x += s * 1.0; t.wob.position.z += s * 0.3; t.wob.rotation.z += Math.sin(k * Math.PI * 2) * 0.15; },   // whips its sprout down at them with a nod
  coinflip: (t, k) => { t.wob.position.y += _e(k) * 0.9; t.wob.position.z += Math.min(1, k * 1.6) * 0.7 * (1 - Math.max(0, k - 0.75) * 4); t.wob.rotation.x += Math.min(1, k * 1.35) * Math.PI * 2; },   // flips itself up and over onto them
  springjab: (t, k) => { if (k < 0.2) { const q = 1 - k * 1.2; t.wob.scale.y *= q; } else { const s = _strike(k - 0.1); t.wob.position.z += s * 0.8; t.wob.scale.z *= 1 + s * 0.5; t.wob.rotation.x += s * 0.3; } },   // squashes, then springs out
};
// called at the end of toyTick: layers the act and emote on top of the normal pose
function actTick(t, dt) {
  windupPose(t);
  if (t.act) {
    const a = t.act; a.t += dt; const k = Math.min(1, a.t / a.d);
    // wind back for the first quarter, then snap through and settle
    const swing = k < 0.25 ? -k / 0.25 : Math.sin((k - 0.25) / 0.75 * Math.PI) * (1 - (k - 0.25) * 0.4);
    if (a.kind === 'punch') { t.wob.rotation.x += swing * 0.32; t.root.rotation.y += swing * 0.45; }
    if (a.kind === 'lunge') { t.wob.rotation.x += swing * 0.45; }
    if (a.kind === 'throw') { t.wob.rotation.x += (k < 0.4 ? -k / 0.4 * 0.5 : Math.sin((k - 0.4) / 0.6 * Math.PI) * 0.6); }
    if (a.kind === 'spin') t.root.rotation.y += k * Math.PI * 4;
    if (a.kind === 'slam') { const q = k < 0.3 ? 1 - k * 1.2 : 1 + Math.sin((k - 0.3) / 0.7 * Math.PI) * 0.35; t.wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); }
    if (a.kind === 'whip') { t.root.rotation.y += k < 0.3 ? -k / 0.3 * 0.9 : -0.9 + Math.min(1, (k - 0.3) / 0.35) * 1.8 - Math.max(0, k - 0.65) / 0.35 * 0.9; t.wob.rotation.z += Math.sin(k * Math.PI) * 0.15; }
    if (a.kind === 'headbutt') { t.wob.rotation.x += k < 0.35 ? -k / 0.35 * 0.35 : Math.sin((k - 0.35) / 0.65 * Math.PI) * 0.75; }
    if (a.kind === 'chop') { t.wob.rotation.x += k < 0.45 ? -k / 0.45 * 0.5 : -0.5 + Math.min(1, (k - 0.45) / 0.2) * 1.2 - Math.max(0, k - 0.65) / 0.35 * 0.7; if (k > 0.55 && k < 0.7) { const q = 0.82; t.wob.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); } }
    if (a.kind === 'clap') { t.wob.rotation.x += Math.sin(k * Math.PI) * 0.3; t.wob.position.y += Math.sin(k * Math.PI) * 0.15; if (t.wings) t.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * (0.3 + Math.sin(k * Math.PI * 3) * 1.2)); }
    if (a.kind === 'stretch') { const q = 1 + Math.sin(k * Math.PI) * 0.35; t.wob.scale.set(1 / Math.sqrt(q), 1, q); t.wob.rotation.x += Math.sin(k * Math.PI) * 0.35; }
    if (a.kind === 'getup') getupTick(t, k);
    if (ATK_POSE[a.kind]) ATK_POSE[a.kind](t, k, a);
    if (a.kind === 'spinhalf') t.root.rotation.y += Math.sin(k * Math.PI) * Math.PI;
    if (a.kind === 'roll') { t.wob.rotation.x += a.t * 16; t.wob.scale.multiplyScalar(0.85); }
    if (a.t >= a.d) t.act = null;
  }
  if (t.emote) {
    const e = t.emote; e.t += dt; const k = e.t / e.d;
    setMood(t, EMOTE_MOOD[e.kind] || 'happy');
    if (e.kind === 'taunt') {             // every toy taunts its own way (TAUNT in acting.js)
      const tk = (TAUNT[t.id] || {}).kind, w = Math.sin(Math.min(1, k * 3) * Math.PI / 2);
      if (tk === 'stare') { t.wob.rotation.x += 0.25 * w; setMood(t, 'grit'); }
      else if (tk === 'bop') t.wob.position.y += Math.abs(Math.sin(e.t * 14)) * 0.15;
      else if (tk === 'wiggle') t.wob.rotation.z += Math.sin(e.t * 25) * 0.2;
      else if (tk === 'shy') { t.root.rotation.y += 0.6 * w; t.wob.rotation.x += 0.2 * w; }
      else if (tk === 'flick') t.wob.rotation.z += Math.sin(e.t * 10) * 0.25;
      else if (tk === 'bend') { const q = 1 + 0.3 * w; t.wob.scale.x /= q; t.wob.rotation.z += 0.5 * w; }
      t.emoteArm = { offer: 'reach', point: 'point', draw: 'draw' }[tk] || null;
    }
    if (e.kind === 'sulk') { t.wob.rotation.x += 0.35 * Math.sin(Math.min(1, k * 3) * Math.PI / 2); t.wob.scale.y *= 0.92; }
    if (e.kind === 'dance') { t.wob.rotation.z += Math.sin(e.t * 12) * 0.3; t.wob.position.y += Math.abs(Math.sin(e.t * 12)) * 0.12; t.root.rotation.y += Math.sin(e.t * 6) * 0.6; }
    if (e.kind === 'wave' || e.kind === 'cheer') t.wob.position.y += Math.abs(Math.sin(e.t * 10)) * (e.kind === 'cheer' ? 0.18 : 0.06);
    if (e.kind === 'gasp') { t.wob.rotation.x -= 0.22 * Math.sin(Math.min(1, k * 4) * Math.PI / 2); }
    if (e.t >= e.d) { t.emote = null; }
  }
}

// ---- signature attacks: every toy's X attack has its own reach, speed, power, look, sound and hit words ----
// reach: added to the base reach (px). cd: seconds between swings. pow: knockback. daze: dizzy build-up per hit.
// cone: how wide it hits (1 = straight ahead only, 0 = a half circle). anim: the swing. col/glow: the hit sparks.
const ATTACKS = {
  battery: { name: 'Jolt Jab', reach: 0, cd: 0.3, pow: 1.0, daze: 1, cone: 0.45, anim: 'zapdash', words: ['BZZT!', 'ZAP!', 'JOLT!'], col: '#fff6a0', glow: '#ffe020', snd: 'hit_zap', flavor: 'a quick electric body-check: crackles, but no freeze' },
  charger: { name: 'Cord Whip', reach: 40, cd: 0.45, pow: 1.05, daze: 1, cone: 0.15, anim: 'cordspin', words: ['WHIP!', 'THWIP!', 'SNAP!'], col: '#f4f3ee', glow: '#c9c7bf', snd: 'hit_whip', flavor: 'long, wide swing of its cord' },
  remote: { name: 'Button Mash', reach: -6, cd: 0.2, pow: 0.72, daze: 0.8, cone: 0.45, anim: 'peck', words: ['CLICK!', 'CLACK!', 'BEEP!'], col: '#ff5a4d', glow: '#ff3020', snd: 'hit_click', flavor: 'very fast, weak jabs' },
  earbud: { name: 'Bass Drop', reach: -10, cd: 0.4, pow: 1.2, daze: 1, cone: 0.5, anim: 'bassdrop', words: ['THUMP!', 'BWOMP!', 'DOOF!'], col: '#e6d6ff', glow: '#a77bff', snd: 'hit_bass', flavor: 'a headbutt with a wub of bass' },
  doodle: { name: 'Scribble Slap', reach: 6, cd: 0.36, pow: 0.9, daze: 1, cone: -0.1, anim: 'scribble', words: ['SCRITCH!', 'SCRIBBLE!', 'SKETCH!'], col: '#c9d9ff', glow: '#2a55d0', snd: 'hit_scritch', flavor: 'hits everything in a half circle' },
  crayon: { name: 'Wax Poke', reach: 26, cd: 0.34, pow: 1.2, daze: 1, cone: 0.75, anim: 'tippoke', words: ['POKE!', 'STAB!', 'JAB!'], col: '#ffb070', glow: '#f07a20', snd: 'hit_poke', flavor: 'long, narrow, hard poke' },
  receipt: { name: 'Paper Cut', reach: 0, cd: 0.24, pow: 0.7, daze: 1.5, cone: 0.35, anim: 'papercut', words: ['FWAP!', 'SNIP!', 'SLICE!'], col: '#ffffff', glow: '#bfb7a2', snd: 'hit_paper', flavor: 'fast and weak, but makes people dizzy quickly' },
  bug: { name: 'Shell Bash', reach: -8, cd: 0.5, pow: 1.4, daze: 1, cone: 0.4, anim: 'shellram', words: ['BONK!', 'CRUNCH!', 'BASH!'], col: '#b6f0a0', glow: '#3aa64a', snd: 'hit_bonk', flavor: 'slow, short and heavy' },
  moth: { name: 'Dust Flap', reach: 10, cd: 0.32, pow: 0.66, daze: 0.7, cone: -0.2, anim: 'flaphop', words: ['FLAP!', 'POOF!', 'FWOOSH!'], col: '#e9e4f0', glow: '#c3bccf', snd: 'hit_flap', dust: true, flavor: 'a wide, light flap that leaves a dust cloud' },
  seed: { name: 'Sprout Whip', reach: 30, cd: 0.4, pow: 1.0, daze: 1, cone: 0.3, anim: 'sproutnod', words: ['THWACK!', 'SWISH!', 'WHAP!'], col: '#b6f0a0', glow: '#6fd157', snd: 'hit_leaf', flavor: 'a long leafy lash' },
  coin: { name: 'Coin Chop', reach: 0, cd: 0.55, pow: 1.5, daze: 1, cone: 0.45, anim: 'coinflip', words: ['CLANG!', 'KA-CHING!', 'CLONK!'], col: '#fff2b0', glow: '#d98c43', snd: 'hit_clang', flavor: 'the slowest swing and the hardest hit' },
  clip: { name: 'Spring Jab', reach: 44, cd: 0.38, pow: 1.0, daze: 1, cone: 0.7, anim: 'springjab', words: ['BOING!', 'SPROING!', 'TWANG!'], col: '#eef3f8', glow: '#8f98a3', snd: 'hit_boing', recoil: 90, flavor: 'the longest reach; bounces you back a little' },
};
// what each toy squeaks when it gets hit
const HURT = { battery: 'ZZT!', charger: 'OOF!', remote: 'BEEP?!', earbud: 'OW!', doodle: 'EEK!', crayon: 'SNAP!', receipt: 'CRINKLE!', bug: 'SKREE!', moth: 'EEP!', seed: 'OUCH!', coin: 'CLINK!', clip: 'BENT!' };
const HURT_PITCH = { battery: 900, charger: 260, remote: 700, earbud: 1100, doodle: 1300, crayon: 600, receipt: 1500, bug: 1700, moth: 1600, seed: 500, coin: 400, clip: 1000 };
