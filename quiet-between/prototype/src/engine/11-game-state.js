// ---------------------------------------------------------------- game state
const G = {
  t: 0, timeScale: 1, hitstop: 0, shake: 0, gravity: HB ? 10.8 : MW || ST || MF || HU || VA || LM ? 8.8 : SP ? 8.8 : 4.9, phase: 'title', count: 0, enc: null, checkpoint: { x: 0, z: -1.5 },
  zeroG: false, burn: false, fuel: 1, quillDown: false, cut: false, input: true, started: 0,
};
const player = {
  x: 0, z: -1.5, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.PI, hp: 100, lastHurt: -99, state: 'idle', st: 0, dur: 0, combo: 0, comboT: 0, hitDone: false,
  phase: 0, speed: 0, guardT: 0, inv: 0, ready: true,
};
// Tender as the bible has her in the field: Cordon boarding suit, helmet on (suits and helmets cut face work)
player.h = humanoid(ST && !AS ? { suit: 0x6f7378, trim: 0x2e3034, visor: 0xffc27a, stripe: 0xb0b4b8, glow: true, scale: .97, kind: 'convict', player: true, noPack: true, anime: true, name: 'TENDER' } // sentenced: convict grey
  : PR || KL ? { suit: 0x274a44, trim: 0x1a1816, visor: 0xffc27a, stripe: 0xc9a24f, glow: true, commander: true, scale: .97, player: true, anime: true, name: 'TENDER' } // Ilse Varga's other suit: the one she works in
  : HB || TG || OR || DP || DOCKED ? { suit: 0x6a6246, trim: 0x34312c, visor: 0xffc27a, stripe: 0xe8731f, glow: true, scale: .97, kind: 'convict', player: true, anime: true, name: 'TENDER' } // convict salvage suit, rank stripped
  : PA || FI || HR || AS || KP || RK ? { suit: 0x274a44, trim: 0x1a1816, visor: 0xffc27a, stripe: 0xc9a24f, cls: 'berthed', kind: 'civ', wear: 1, scale: .97, player: true, noPack: true, anime: true, name: 'TENDER' } // Ilse Varga, ore: what money wears
  : { suit: 0x34364e, trim: 0x2a2a30, visor: 0xffc27a, stripe: 0xe1af63, commander: true, scale: .97, player: true, anime: true, name: 'TENDER' });
player.h.setHelmet && player.h.setHelmet(!!(HB || OR || OX || PR || KL)); // helmet on where the air or the job demands it; off where people live
player.root = player.h.root; player.tilt = player.h.tilt;

const enemies = [], allies = [], bolts = [], fx = [];
const POOLS = []; // acid pools on Harbor: {x, z, r, m}
function acidPool(x, z, r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0xc8e040, transparent: true, opacity: .55, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .025, z); scene.add(m);
  const rim = new THREE.Mesh(new THREE.RingGeometry(r, r + .18, 28), new THREE.MeshBasicMaterial({ color: 0x5a6a18, transparent: true, opacity: .7, depthWrite: false })); rim.rotation.x = -Math.PI / 2; rim.position.set(x, .026, z); scene.add(rim);
  POOLS.push({ x, z, r, m }); }
// ---- scripted traversal on a drop: grapple swings, ladders and lines. Points [x, y, z] and when (0..1) each is reached
const PLANKS = [], TRAV = { on: false };
const onPlank = (x, z) => PLANKS.some(p => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.a), s = Math.sin(p.a), u = dx * c - dz * s, v = dx * s + dz * c; return Math.abs(u) < p.L / 2 && Math.abs(v) < .45; });
function trav(pts, dur, at) { TRAV.on = true; TRAV.pts = pts; TRAV.t = 0; TRAV.dur = dur; TRAV.at = at || pts.map((_, i) => i / (pts.length - 1)); G.input = false; player.state = 'idle'; }
function liftTo(x, z, line) { G.input = false; TRAV.on = true; TRAV.pts = null; $('fade').classList.add('on'); REC.on ? REC.sfx('ct-lift', .9) : SFX.rumble(1.6); shake(.3); if (line) say(line);
  setTimeout(() => { player.x = x; player.z = z; player.vx = player.vz = 0; for (const a of allies) if (!a.down) { a.x = x + rnd(-1, 1); a.z = z - 1; } $('fade').classList.remove('on'); TRAV.on = false; G.input = true; }, 1100); }
function holdTick(dt) { // things you hold Use on: the breaker, the shutter
  if (!RN || !RNS.lift) return; const t = useTarget();
  if (t === 'breaker' && G.useHeld && !RNS.lift.powered) { RNS.lift.p += dt / 1.6; spark(4.4, 1.4, -50, 0x9fe8ff, 2, 2); if (RNS.lift.p >= 1) { RNS.lift.powered = true; RNS.ledM.material = M.screen; REC.on ? REC.sfx('ct-breaker', 1) : (SFX.clang(), tone(220, .4, 'sawtooth', .06, 200)); say('The breaker goes over with a sound like a knuckle. Somewhere below, a motor wakes up and complains.'); } }
  const S_ = RNS.shutter; if (S_ && t === 'shutter' && G.useHeld && SAVE.cutter && !S_.open) { S_.p += dt / 2; spark(-14.4, 1, -37, 0x9fe8ff, 3, 3); if (Math.random() < dt * 8) SFX.zap(); if (S_.p >= 1) { S_.open = true; S_.sh.visible = S_.weld.visible = false; S_.shB.on = false; SFX.clang(); say('The weld gives. Somebody shut this yard three hundred years ago and meant it.'); } }
  if (RNS.walkway && RNS.walkway.fall) { const m = RNS.walkway.m; m.position.y -= dt * 6; m.rotation.z += dt * 2; if (m.position.y < -8) { m.visible = false; RNS.walkway.fall = 0; } }
  if (player.x > 150) { if (!RNS.lamp) { RNS.lamp = new THREE.PointLight(0xffe0b0, 22, 14, 1.4); scene.add(RNS.lamp); } RNS.lamp.position.set(player.x + Math.sin(player.yaw) * 1.2, 2.2, player.z + Math.cos(player.yaw) * 1.2); RNS.lamp.visible = true; }
  else if (RNS.lamp && !RNS.c.night) RNS.lamp.visible = false;
}
function travTick(dt) {
  if (!TRAV.on || !TRAV.pts) return; TRAV.t += dt; const u = Math.min(1, TRAV.t / TRAV.dur), A = TRAV.at, P = TRAV.pts; let i = 0; while (i < A.length - 2 && u > A[i + 1]) i++;
  const k = clamp((u - A[i]) / (A[i + 1] - A[i] || 1), 0, 1), a = P[i], b = P[i + 1];
  player.x = lerp(a[0], b[0], k); player.z = lerp(a[2], b[2], k); const y = lerp(a[1], b[1], k); player.h.root.position.set(player.x, y, player.z); player.yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) || player.yaw;
  if (u >= 1) { TRAV.on = false; G.input = true; player.h.root.position.y = 0; puff(player.x, .05, player.z, 0x8a7a5a, 3, .6, .7, .4); }
}
const inPool = (x, z) => POOLS.some(q => Math.hypot(x - q.x, z - q.z) < q.r) && !onPlank(x, z);
const MH = {}; // mission hooks: intro(), update(dt), world(dt)
const USES = []; // interactables {id, x, z, r, label, can(), use()}
// story timers run on game time, so slow phones and hitstop never put beats out of order
const timers = [];
function after(fn, ms) { timers.push({ at: G.t + ms / 1000, fn }); }
function runTimers() { for (let i = timers.length - 1; i >= 0; i--) if (G.t >= timers[i].at) { const t = timers.splice(i, 1)[0]; t.fn(); } }
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two'];
const cap1 = w => w[0].toUpperCase() + w.slice(1);
// after a fight: a breath, a check of the line (her father's habit: hands, clip, breath; trust nothing you haven't checked). Never a tally.
const AFTER_LINES = ['Hands. Clip. Breath. Still here.', 'I check my line without thinking. Dad\'s habit. It\'s still holding.', 'Breathe. Check the hands. Move.', 'Quiet. The ship ticks around me like it\'s cooling.',
  'My knuckles are split. Fine. They\'ve been split before.', 'Line\'s good. I\'m good. Mostly.', 'The air smells of hot metal and somebody else\'s fear. Some of it\'s mine.', 'Nobody else gets up. I wait to be sure.'];
let afterI = 0;
if (typeof HB !== 'undefined' && HB) AFTER_LINES.splice(3, 1); // there's no ship ticking round her on Harbor
function countLine(from, to) { if (HB || G.vacuum || G.zeroG) while (/air smells|ship ticks/.test(AFTER_LINES[afterI % AFTER_LINES.length])) afterI++; /* she's got a helmet on, and there's nothing round her to smell or hear */ return to > from ? AFTER_LINES[(afterI++) % AFTER_LINES.length] : 'Nothing. Good. I check my line anyway.'; }

