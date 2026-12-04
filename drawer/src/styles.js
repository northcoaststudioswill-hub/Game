// ---- v4.3: every toy grabs, throws, attacks from the air and hits differently ----

// --- grab and throw. range: how far it can grab (×80 px). off: how far in front it holds them (px; close, chest to chest, so the hands are on them). lift: how high (world).
// esc: extra mashes needed to break free. lock: seconds they can't wriggle at all. pow/vz: throw distance and height.
const GRABSTYLE = {
  battery: { name: 'Zap Toss', grab: 'GOTCHA!', range: 1, off: 30, lift: 0.85, esc: 0, lock: 0, pow: 1.25, vz: 420, fx: 'spark', throw: 'ZAP TOSS!' },
  charger: { name: 'Cord Lasso', grab: 'YOINK!', range: 2.1, off: 34, lift: 0.85, esc: 0, lock: 0, pow: 1.05, vz: 380, fx: 'spin', throw: 'YEET!' },
  remote: { name: 'Pause & Toss', grab: 'PAUSED!', range: 1, off: 30, lift: 0.85, esc: 0, lock: 0.9, pow: 1.0, vz: 450, fx: null, throw: 'PLAY!' },
  earbud: { name: 'Bass Launch', grab: 'GOT YOU!', range: 1, off: 28, lift: 0.8, esc: 0, lock: 0, pow: 1.4, vz: 520, fx: 'ring', throw: 'DROP THE BASS!' },
  doodle: { name: 'Scribble Spin', grab: 'SKETCHED!', range: 1.1, off: 30, lift: 0.85, esc: 0, lock: 0, pow: 1.0, vz: 440, fx: 'dizzy', throw: 'SCRIBBLE!' },
  crayon: { name: 'Pole Shove', grab: 'GOT A POINT!', range: 1.2, off: 64, lift: 0.8, esc: 0, lock: 0, pow: 1.35, vz: 220, fx: null, throw: 'SHOVE!' },
  receipt: { name: 'Wrap Up', grab: 'WRAPPED!', range: 1, off: 28, lift: 0.8, esc: 2, lock: 1.1, pow: 1.15, vz: 200, fx: 'roll', throw: 'ROLL OUT!' },
  bug: { name: 'Shell Ride', grab: 'HOP ON!', range: 1, off: -4, lift: 1.45, esc: 0, lock: 0, pow: 1.1, vz: 560, fx: null, throw: 'BUCKED!' },
  moth: { name: 'Fluffy Hug', grab: 'HUG!', range: 1, off: 26, lift: 1.6, esc: -2, lock: 0, pow: 0.8, vz: 320, fx: 'dizzy', throw: 'BYE BYE!' },
  seed: { name: 'Vine Sling', grab: 'VINED!', range: 1.6, off: 32, lift: 0.85, esc: 1, lock: 0, pow: 1.1, vz: 420, fx: null, throw: 'SLING!' },
  coin: { name: 'Coin Flip Toss', grab: 'HEADS OR TAILS?', range: 1, off: 30, lift: 0.95, esc: 0, lock: 0, pow: 0.9, vz: 680, fx: 'spin', throw: 'FLIP!' },
  clip: { name: 'Clip On', grab: 'CLIPPED!', range: 1.1, off: 24, lift: 0.8, esc: 2, lock: 0, pow: 1.3, vz: 300, fx: null, throw: 'TWANG!' },
};
const GS = u => GRABSTYLE[u.char] || GRABSTYLE.remote;

// --- jump attacks (A then X in the air). dive: a flying kick forward. pound: straight down with a shockwave on landing.
// spin: spins in the air hitting everyone around.
const AIRATK = {
  battery: { kind: 'dive', name: 'Zap Dive', pow: 1.05, words: ['ZZZAP!', 'BZZT!'] },
  charger: { kind: 'dive', name: 'Plug Kick', pow: 1.0, words: ['PLUGGED!', 'KAPOW!'] },
  remote: { kind: 'dive', name: 'Fast-Forward Kick', pow: 0.95, words: ['FAST FORWARD!', 'SKIP!'] },
  earbud: { kind: 'pound', name: 'Bass Drop', pow: 1.15, words: ['BWOMMM!', 'DROP!'] },
  doodle: { kind: 'spin', name: 'Scribble Storm', pow: 0.85, words: ['SCRIBBLE!', 'SCRITCH!'] },
  crayon: { kind: 'dive', name: 'Tip Spear', pow: 1.3, words: ['SPEAR!', 'STAB!'] },
  receipt: { kind: 'spin', name: 'Paper Tornado', pow: 0.8, words: ['FWIP FWIP!', 'PAPERCUTS!'] },
  bug: { kind: 'pound', name: 'Shell Drop', pow: 1.25, words: ['CRUNCH!', 'SHELL SHOCK!'] },
  moth: { kind: 'spin', name: 'Dust Bomb', pow: 0.6, words: ['POOF!', 'DUSTED!'], dust: true },
  seed: { kind: 'dive', name: 'Seed Drop', pow: 1.0, words: ['PLANTED!', 'THWACK!'] },
  coin: { kind: 'pound', name: 'Heads Down', pow: 1.35, words: ['KA-CHUNK!', 'CLANG!'] },
  clip: { kind: 'pound', name: 'Spring Stomp', pow: 1.0, words: ['BOING!', 'SPROING!'], rebound: true },
};
const AIR = u => AIRATK[u.char] || AIRATK.remote;

// --- what each toy's normal attack does to the toy it hits
// launch: pops them up · spin: spins them round · push: flat and far · pull: yanks them toward you · trip: knocks them over
// jolt: a shudder and sparks (no freeze) · float: floaty and slow for a moment · stagger: a short stumble
const REACT = { battery: 'jolt', charger: 'pull', remote: 'stagger', earbud: 'launch', doodle: 'spin', crayon: 'push', receipt: 'spin', bug: 'launch', moth: 'float', seed: 'trip', coin: 'launch', clip: 'push' };
function hitReact(g, u, v, nx, ny, pow) {
  if (kbOf(v) === 0) return;
  switch (REACT[u.char]) {
    case 'launch': v.vz = Math.max(v.vz || 0, 230 + 140 * pow); v.stun = Math.max(v.stun, 0.35); break;
    case 'spin': if (v.toy) { toyAct(v.toy, 'spin'); v.toy.spin = 0; } v.daze = (v.daze || 0) + 0.4; break;
    case 'push': v.kx += nx * 160 * pow; v.ky += ny * 160 * pow; break;
    case 'pull': v.kx -= nx * 380; v.ky -= ny * 380; popText(g, v, 'YANK!', '#f4f3ee', 0.6); break;
    case 'trip': v.stun = Math.max(v.stun, 0.55); v.knock = [nx, ny]; break;
    case 'jolt': if (v.toy) toyHit(v.toy, nx, ny, 2.2); fx3(g, v.x, v.y, 1.0, { n: 8, col: '#fff6a0', glow: '#ffe020', size: 0.06, spread: 3, up: 2 }); break;
    case 'float': v.floatT = 0.8; v.vz = Math.max(v.vz || 0, 160); fx3(g, v.x, v.y, 0.8, { n: 8, col: '#e9e4f0', size: 0.16, spread: 1.5, up: 0.6, life: 1 }); break;
    case 'stagger': v.stun = Math.max(v.stun, 0.28); break;
  }
}

// --- air attacks: called when a jumping toy presses attack
function airAttack(g, u) {
  const A = AIR(u); u.airAtk = A.kind; toyAct(u.toy, ATTACKS[u.char].anim); sfx('whoosh');
  if (A.kind === 'dive') { u.kicked = true; u.kickT = 0.45; u.kx += u.face[0] * 480 * (0.8 + 0.2 * A.pow); u.ky += u.face[1] * 480 * (0.8 + 0.2 * A.pow); u.vz = Math.max(u.vz, 160); }
  else if (A.kind === 'pound') { u.pound = true; u.kx *= 0.2; u.ky *= 0.2; u.mvx *= 0.2; u.mvy *= 0.2; u.slam = true; popText(g, u, A.name.toUpperCase() + '!', COLORS[u.seat], 0.6); }
  else if (A.kind === 'spin') { u.spinAtkT = 0.6; u.spinHit = new Set(); u.floatT = 0.6; }
}
// a ground-pound lands: a shockwave knocks everyone near away (a spring-stomp bounces you back up)
function poundLand(g, u) {
  const A = AIR(u); u.pound = false; u.slam = false;
  SHAKE = Math.max(SHAKE, 12); sfx('kick'); noise(0.15, 0.12, 200); impactRing(g, u.x, u.y, '#fff2b0', 1.8);
  g.world.puffs.add(new THREE.Vector3((u.x - g.CX) * S3, (u.lastY || 0) + 0.2, (u.y - g.CY) * S3), { n: 18, col: '#f3e6d0', size: 0.16, spread: 4.5, up: 1.2 });
  let hit = 0;
  for (const v of g.us) {
    if (v === u || !v.alive || v.out >= 0 || v.heldBy || v.hang > 0 || v.z > 30 || !isFoe(u, v)) continue;
    const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; if (d > 125) continue;
    const k = (1 - d / 140) * A.pow; shove(v, dx / d * 560 * k, dy / d * 560 * k, u); v.vz = Math.max(v.vz || 0, 260 * k); v.stun = Math.max(v.stun, 0.5); v.knock = [dx / d, dy / d];
    popText(g, v, pick(A.words), '#ffcf3a', 0.9); hurtSfx(v.char); hit++; recU(u, 'hits');
  }
  if (hit) { slowmo(0.2); crowd('ooh'); }
  if (A.rebound) { u.vz = 520; u.jumping = true; }                       // Paperclip springs back up
}
// spin attacks: everyone you touch while spinning gets knocked aside (Moth's leaves a dizzying dust cloud)
function spinTick(g, u, dt) {
  if (!(u.spinAtkT > 0)) return;
  u.spinAtkT -= dt; const A = AIR(u);
  if (u.toy) u.toy.root.rotation.y += dt * 30;
  if (A.dust && Math.random() < 0.5) fx3(g, u.x, u.y, 0.6, { n: 2, col: '#d8d2c8', size: 0.2, spread: 1.6, up: 0.2, life: 1.2 });
  for (const v of g.us) {
    if (v === u || u.spinHit.has(v) || !v.alive || v.out >= 0 || v.heldBy || v.hang > 0 || !isFoe(u, v)) continue;
    const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; if (d > 84) continue;
    u.spinHit.add(v); shove(v, (dx / d * 0.6 - dy / d * 0.8) * 420 * A.pow, (dy / d * 0.6 + dx / d * 0.8) * 420 * A.pow, u); v.stun = Math.max(v.stun, 0.3);
    if (A.dust) { v.dizzy = Math.max(v.dizzy || 0, 1.2); v.stun = Math.max(v.stun, 1.2); }
    popText(g, v, pick(A.words), '#e9e4ff', 0.8); hurtSfx(v.char); recU(u, 'hits'); hitConfirm(g, v, A.pow);
  }
}
// --- grab effects when thrown
function throwFx(g, u, v) {
  const S = GS(u); popText(g, u, S.throw, COLORS[u.seat], 0.8);
  if (S.fx === 'spark') fx3(g, v.x, v.y, 1, { n: 12, col: '#fff6a0', glow: '#ffe020', size: 0.07, spread: 3, up: 2 });
  if (S.fx === 'spin' && v.toy) toyAct(v.toy, 'spin');
  if (S.fx === 'dizzy') { v.dizzy = Math.max(v.dizzy || 0, 1.0); }
  if (S.fx === 'ring') impactRing(g, u.x, u.y, '#a77bff', 1.3);
  if (S.fx === 'roll' && v.toy) toyAct(v.toy, 'roll');
}
