// PARK HOOPS: a half court on the brick square south of the skatepark. Walk up to the ball, press {grab}, and Kip
// hoops, at 99 everything: every dribble move, every jumper, every dunk package, with the street-ball animation
// library from GOT NEXT (js/gnpose.js) driving Kip's bones (the 'hoop' clip in js/character.js).
//   stick      dribble around (camera-relative)          sprint (RT / PUSH)   faster
//   trick (X)  hold to rise, let go at the top: green = cash. A tap is a pump fake.
//              driving at the rim: a dunk (a different package every time) or, walking in, a layup
//   jump (A)   a dribble move picked by the stick: sideways a crossover family, away a step-back family,
//              no stick a hesi, forward-diagonal a spin. Shoot out of a step-back for the step-back jumper.
//              No ball: a jump (rebounds)
//   grind (Y)  celebrate        grab (B)  leave the court (the ball stays on the free-throw line)
// Shot odds, the green window, miss shapes and rim rolls follow GOT NEXT's rules for a 99 shooter.
// At the ball a card picks the game (stick / D-pad, A or X; tap on touch) and the ball: the court ball or Moxie,
// shrunk to ball size, face and all.
//   Open Shoot          no clock, no rules
//   Around the World    seven spots round the key in order, a make moves you on; 60 s
//   3-Point Contest     five racks of five, the last ball of a rack (the money ball, Moxie if she's the ball) is 2; 60 s
//   Dunk Contest        five dunks, five judges out of 10: new packages, speed and a long takeoff score
// In a contest grab ends it (back to the card); on the card, or in Open Shoot, grab leaves the court.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { clamp, lerp, smooth, damp, dampAngle, wrapAngle } from './util.js';
import { glyph } from './glyphs.js';
import { poseOf, blendPose, animProfile } from './gnpose.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const G = 9.8, BALL_R = 0.12, RIM_R = 0.23;
// the court: hoop at the south end, the court opening north toward the skatepark
export const HOOP = V3(38, 3.05, 34.6);
const BOARD_Z = HOOP.z + 0.34, BASE_Z = HOOP.z + 1.2, ARC = 6.75;
export const COURT = { x0: 30.5, x1: 45.5, z0: 21.8, z1: BASE_Z };
const SPOT = V3(38, BALL_R, 30.0); // the ball waits on the free-throw line
// Kip at 99
const RUN = 4.8, SPRINT = 6.9, ACC = 34, JUMPER = { rel: 0.56, arc: 1.1, kick: true, win: 0.006 }; // The Lawsuit: leg kick
const WIN = (0.05 + 0.05 + JUMPER.win) * 1.2 * 1.1; // GOT NEXT's green window at Shot IQ / shooting 99, practice
const MOVES = {
  cross: { n: 'Basic Cross', dur: 0.34, burst: 5.2, swap: true, via: 'front' },
  tween: { n: 'Tween Machine', dur: 0.28, burst: 5.6, swap: true, via: 'under' },
  behind: { n: 'Behind The Back Taxes', dur: 0.42, burst: 6.6, swap: true, via: 'behind' },
  inout: { n: 'Insider Trading', dur: 0.32, burst: 5.8 },
  killer: { n: 'Hostile Takeover', dur: 0.38, burst: 6.8, swap: true, via: 'front' },
  shammgod: { n: 'The Shell Company', dur: 0.46, burst: 7.4, swap: true, via: 'wide' },
  stepback: { n: 'Stepback', dur: 0.36, burst: 5.4, back: 1.1 },
  hesi: { n: 'Hesi Pull', dur: 0.3, burst: 2.0 },
  snatch: { n: 'Clawback', dur: 0.34, burst: 6.4, back: 0.9 },
  moonwalk: { n: 'Moonwalk Stepback', dur: 0.44, burst: 7.6, back: 1.6 },
  spin: { n: 'Spin Cycle', dur: 0.44, burst: 6.2, spin: 1 },
  halfspin: { n: 'Fake News Spin', dur: 0.4, burst: 6.0, spin: 0.5 },
};
const SIDE = ['cross', 'tween', 'behind', 'inout', 'killer', 'shammgod'], BACK = ['stepback', 'snatch', 'moonwalk'], DIAG = ['spin', 'halfspin'];
const DUNKS = [['twohand', 'Two-Hand Tax Return'], ['tomahawk', 'Tomahawk Missile'], ['windmill', 'Wind Turbine'], ['cradle', 'Rock The Cradle'], ['clutch', 'Double Dip'],
  ['three60', '360 No-Scope'], ['scratch', 'Back Scratcher'], ['gavel', 'The Gavel'], ['squat', 'Rim Squatter'], ['legs', 'The Loophole'], ['wind360', 'Turbine 360']];
// the basic packages: what the skill stick's push to the rim gets, picked by how he comes in
const BASIC = { onehand: 'One-Hand Flush', cock: 'Cocked Back', hammer: 'Sledgehammer', twohand: 'Two-Hand Tax Return', hangtwo: 'Hang Time', lean: 'Lay It Sideways', reverse: 'Back Door Jam', tip: 'Flush' };
// flick the skill stick on the way up and he changes his mind in the air
const AIRMOD = { L: ['windmill', 'Wind Turbine'], R: ['gavel', 'The Gavel'], DL: ['legs', 'The Loophole'], DR: ['scratch', 'Back Scratcher'], UL: ['cradle', 'Rock The Cradle'], UR: ['tomahawk', 'Tomahawk Missile'], D: ['clutch', 'Double Dip'], U: ['hammer', 'Sledgehammer'], SPIN: ['three60', '360 No-Scope'] };
const LAYUPS = [['lay', 'Lay-in'], ['finger', 'Finger Roll'], ['scoop', 'Scoop'], ['reverse', 'Reverse'], ['over', 'Over The Top'], ['spin', 'Spin Layup'], ['switch', 'Hand Switch'], ['under', 'Up And Under'], ['hang', 'Hang And Adjust'], ['quick', 'Wrong Foot']];
const DIR8 = ['U', 'UR', 'R', 'DR', 'D', 'DL', 'L', 'UL'];
const dir8 = (x, y) => DIR8[((Math.round(Math.atan2(x, -y) / (Math.PI / 4)) % 8) + 8) % 8]; // stick down is +y
const HOP_T = 0.34, FLOAT_REL = 0.28;
const CELEBS = ['flexdown', 'toosmall', 'shh', 'rock', 'nightnight', 'pound', 'shrug', 'shimmy', 'iceveins', 'goggles', 'salute', 'airflex', 'greenbean'];
const CALL_GREEN = ['GREEN', 'CASH', 'WET', 'MONEY'], CALL_MAKE = ['BUCKET', 'GOOD', 'COUNT IT', 'BANG'];
const MODES = [
  { id: 'open', n: 'Open Shoot', d: 'No clock, no rules. Just hoop.' },
  { id: 'world', n: 'Around the World', d: 'Seven spots round the key. Make one to move on. 60 seconds.' },
  { id: 'three', n: '3-Point Contest', d: 'Five racks of five. The money ball counts 2. 60 seconds.' },
  { id: 'dunk', n: 'Dunk Contest', d: 'Five dunks, five judges. Make every one different.' },
];
const arcSpot = (deg, r) => V3(HOOP.x + Math.sin(deg * Math.PI / 180) * r, 0, HOOP.z - Math.cos(deg * Math.PI / 180) * r);
const WORLD = [-80, -53, -27, 0, 27, 53, 80].map((a) => arcSpot(a, 4.6));
const RACKS = [-86, -45, 0, 45, 86].map((a) => arcSpot(a, 7.15));
const CLOCK = 60, MOX_S = BALL_R / 0.42 * 1.25;
const DUNK_STYLE = { three60: 0.9, windmill: 0.8, legs: 1.0, scratch: 0.7, cradle: 0.5, tomahawk: 0.4, gavel: 0.5, clutch: 0.6, squat: 0.3, twohand: 0, onehand: 0, cock: 0.2, hammer: 0.3, hangtwo: 0.2, lean: 0.3, reverse: 0.6, tip: 0 };
const PROF = animProfile({ name: 'Kip', build: { body: { h: 76, w: 0, s: 0 } } });
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- meshes ----------
function courtTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 960; const x = c.getContext('2d');
  const S = 1024 / 15, ox = (m) => (m - COURT.x0) * S, oz = (m) => (BASE_Z - m) * S; // world -> canvas (baseline at the top)
  x.fillStyle = '#3a3d45'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.06})`; x.fillRect(Math.random() * c.width, Math.random() * c.height, 3, 3); }
  // the paint
  x.fillStyle = '#c4502a'; x.fillRect(ox(38 - 2.45), oz(BASE_Z), 4.9 * S, 5.8 * S);
  x.strokeStyle = '#f1ece0'; x.lineWidth = 7;
  x.strokeRect(4, 4, c.width - 8, c.height - 8);
  x.strokeRect(ox(38 - 2.45), oz(BASE_Z), 4.9 * S, 5.8 * S);
  x.beginPath(); x.arc(ox(38), oz(BASE_Z - 5.8), 1.8 * S, 0, Math.PI * 2); x.stroke();
  // the three: corners straight to the break, then the arc round the rim
  const brk = Math.sqrt(ARC * ARC - 6.6 * 6.6);
  x.beginPath(); x.moveTo(ox(38 - 6.6), oz(BASE_Z)); x.lineTo(ox(38 - 6.6), oz(HOOP.z - brk));
  x.arc(ox(38), oz(HOOP.z), ARC * S, Math.PI - Math.atan2(brk, 6.6), Math.atan2(brk, 6.6), true); x.lineTo(ox(38 + 6.6), oz(BASE_Z)); x.stroke();
  x.beginPath(); x.arc(ox(38), oz(HOOP.z), 1.25 * S, 0, Math.PI); x.stroke(); // restricted area
  x.font = 'bold 120px sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(242,157,42,0.85)'; x.fillText('KIP', ox(38), oz(24.2));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function boardTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 150; const x = c.getContext('2d');
  x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, 256, 150); x.strokeStyle = '#c4502a'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 142); x.strokeRect(88, 62, 80, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ballMesh() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 18, 14), toon(0xe0702a)); b.castShadow = true; g.add(b);
  b.add(new THREE.Mesh(b.geometry, outline(0.012)));
  const seam = toon(0x1a1220);
  for (const [rx, ry] of [[Math.PI / 2, 0], [0, 0], [0, Math.PI / 2]]) { const s = new THREE.Mesh(new THREE.TorusGeometry(BALL_R * 1.005, 0.006, 4, 28), seam); s.rotation.set(rx, ry, 0); g.add(s); }
  return g;
}

// celebration hand shapes [R, L]
const HAND_CELEB = {
  flexdown: ['fist', 'fist'], airflex: ['fist', 'fist'], pound: ['fist', 'open'], greengiant: ['fist', 'fist'], pout: ['fist', 'fist'],
  shh: ['point', 'relaxed'], wag: ['point', 'relaxed'], iceveins: ['point', 'open'], callme: ['thumbsUp', 'open'], count: ['open', 'open'],
  salute: ['flat', 'relaxed'], pour40: ['grip', 'flat'], goggles: ['claw', 'claw'], toosmall: ['flat', 'relaxed'], floor: ['flat', 'flat'],
  shrug: ['open', 'open'], eagle: ['open', 'open'], nightnight: ['flat', 'flat'], bow: ['open', 'open'], rock: ['grip', 'grip'],
  stare: ['loose', 'loose'], shimmy: ['loose', 'loose'], greenbean: ['flat', 'flat'], fentlean: ['loose', 'loose'],
};
export class Hoops {
  constructor(game) {
    this.g = game; this.on = null; this.s = { buckets: 0, greens: 0, dunks: 0, best: 0, ball: 'court', world: 0, worldT: 0, three: 0, dunk: 0 };
    this.spent = [];
    this.ball = { pos: SPOT.clone(), vel: V3(), state: 'rest', t: 0, spin: 0 };
  }
  serialize() { return this.s; }
  load(s) { if (s) Object.assign(this.s, s); }

  build() {
    const g = this.g, sc = g.scene, cw = g.world;
    // the court surface (a hair above the bricks)
    const w = COURT.x1 - COURT.x0, d = COURT.z1 - COURT.z0;
    const court = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(0xffffff, { map: courtTexture() }));
    court.rotation.set(-Math.PI / 2, 0, Math.PI); court.position.set((COURT.x0 + COURT.x1) / 2, 0.014, (COURT.z0 + COURT.z1) / 2); court.receiveShadow = true; sc.add(court);
    // the hoop: a pole behind the baseline, an arm, the board, the rim and the net
    const steel = toon(0x5d6470), red = toon(0xd8452a);
    const pz = BASE_Z + 0.25, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.5, 10), steel); pole.position.set(HOOP.x, 1.75, pz); pole.castShadow = true; sc.add(pole);
    pole.add(new THREE.Mesh(pole.geometry, outline(0.02)));
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, pz - BOARD_Z), steel); arm.position.set(HOOP.x, 3.38, (pz + BOARD_Z) / 2 + 0.02); sc.add(arm);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.05), [steel, steel, steel, steel, toon(0xffffff, { map: boardTexture() }), steel]);
    board.position.set(HOOP.x, 2.9 + 0.525, BOARD_Z + 0.025); board.rotation.y = Math.PI; board.castShadow = true; sc.add(board);
    board.add(new THREE.Mesh(board.geometry, outline(0.015)));
    // the rim and net hang off a hinge at the back of the rim, so a dunk can bend the rim down and let it spring back
    const hinge = new THREE.Group(); hinge.position.set(HOOP.x, HOOP.y, HOOP.z + RIM_R); sc.add(hinge);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(RIM_R, 0.018, 6, 28), red); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0, -RIM_R); hinge.add(rim);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, BOARD_Z - HOOP.z - RIM_R), red); brace.position.set(HOOP.x, HOOP.y - 0.01, (BOARD_Z + HOOP.z + RIM_R) / 2); sc.add(brace);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(RIM_R, 0.14, 0.42, 14, 4, true), new THREE.MeshBasicMaterial({ color: 0xf4f1e8, wireframe: true, transparent: true, opacity: 0.85 }));
    const netP = new THREE.Group(); netP.position.set(0, 0, -RIM_R); hinge.add(netP); net.position.set(0, -0.21, 0); netP.add(net);
    this.rim = rim; this.net = net; this.netP = netP; this.hinge = hinge; this.netT = 0; this.rimT = 0;
    this.rimA = 0; this.rimV = 0; this.netA = 0; this.netV = 0; // the rim's bend and the net's whip (springs)
    // solid where it should be: the pole, and the board up high
    cw.add({ type: 'cyl', x: HOOP.x, z: pz, y0: 0, y1: 3.5, r: 0.13, tags: { pole: true, noWallride: true, noCam: true } });
    cw.add({ type: 'box', x: HOOP.x, z: BOARD_Z + 0.03, y0: 2.9, y1: 3.95, hx: 0.9, hz: 0.04, tags: { noCam: true } });
    // the ball and its shadow
    this.bm = ballMesh(); this.bm.position.copy(SPOT); sc.add(this.bm);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(BALL_R * 1.1, 14), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.renderOrder = -1; sc.add(sh); this.shadow = sh;
    // the HUD: a score line, the controls and the shot meter
    const hud = document.createElement('div'); hud.id = 'hoops';
    hud.innerHTML = '<b>PARK HOOPS · KIP 99</b><span id="hoopsS"></span><em id="hoopsHow"></em><i id="hoopsMeter"><u></u><s></s></i><strong id="hoopsCall"></strong>' +
      '<div id="hoopsPick"><h4>PARK HOOPS</h4><ol></ol><p class="ballRow"><button data-ball="court">Court ball</button><button data-ball="moxie">Moxie</button></p><small></small></div>';
    document.body.appendChild(hud); this.hud = hud;
    // touch: tap a game, tap a ball
    hud.querySelectorAll('.ballRow button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.setBall(b.dataset.ball); }));
    // the spot ring (Around the World, the racks) and the ball rack
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.6, 32), new THREE.MeshBasicMaterial({ color: 0xf2c14e, transparent: true, opacity: 0.85, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; sc.add(ring); this.ring = ring;
    const rack = new THREE.Group(); const legM = toon(0x5d6470);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.3), legM); shelf.position.y = 0.62; rack.add(shelf);
    for (const x of [-0.55, 0.55]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.26), legM); l.position.set(x, 0.31, 0); rack.add(l); }
    this.rackBalls = [];
    for (let i = 0; i < 5; i++) { const b = ballMesh(); b.position.set(-0.48 + i * 0.24, 0.62 + BALL_R, 0); if (i === 4) b.children[0].material = toon(0xd23a8a); rack.add(b); this.rackBalls.push(b); }
    rack.visible = false; sc.add(rack); this.rack = rack;
    this.meterFill = hud.querySelector('#hoopsMeter s'); this.meterWin = hud.querySelector('#hoopsMeter u');
    this.meterWin.style.bottom = `${(1 - WIN) / 1.6 * 100}%`; this.meterWin.style.height = `${WIN * 2 / 1.6 * 100}%`;
  }

  // ---------- coming and going ----------
  near() { const P = this.g.player; return !this.on && P.pos.distanceTo(this.ball.pos) < 1.8 && this.ball.state === 'rest' && Math.abs(P.pos.y - this.ball.pos.y) < 1.2; }
  busy() { const g = this.g; return g.dlg || g.opening?.cine || g.opening?.line || g.skate?.active || g.sessions?.active || g.runs?.active || g.crown?.active || g.deliveries?.active || g.missions?.challenge || g.playground?.building; }
  start() {
    const g = this.g, P = g.player; if (this.on || this.busy()) return;
    if (P.mode !== 'foot') P.tryForm('foot');
    this.sk = null; // the skill stick starts clean
    P.locked = true; P.hoopClip = 'hoop'; P.state = 'ground';
    this.on = { x: P.pos.x, z: P.pos.z, y: 0, vy: 0, vx: 0, vz: 0, face: P.yaw, st: 'pick', t: 0, hand: 'R', ph: 0, dph: 0, sp: 0, mode: null, game: null, pickI: 0,
      ballKind: this.s.ball === 'moxie' && this.moxieOK() ? 'moxie' : 'court',
      pose: null, cur: null, shot: null, mv: null, fin: null, cel: null, lastMv: null, mvIdx: { side: 0, back: 0, diag: 0 }, dunkI: Math.floor(Math.random() * DUNKS.length), layI: 0,
      streak: 0, run: { buckets: 0, greens: 0, pts: 0 }, out: 0 };
    this.give(); g.audio.tone(330, 440, 0.12, 'triangle', 0.12);
    document.body.classList.add('hooping'); this.pickOpen(); this.hudText();
  }
  stop(quiet) {
    const g = this.g, P = g.player, H = this.on; if (!H) return;
    P.locked = false; P.hoopClip = null; P.pos.y = 0; P.vel.set(0, 0, 0); P.state = 'ground'; g.kip.ctx.gn = null; P.yaw = H.face;
    this.on = null; this.ball.state = 'rest'; this.ball.pos.copy(SPOT); this.ball.vel.set(0, 0, 0); this.ball.money = false;
    document.body.classList.remove('hooping'); this.hud.classList.remove('on', 'picking');
    this.moxSync(0); this.ring.visible = false; this.rack.visible = false;
    if (!quiet && H.run.buckets) g.hud.toast(`Good run: ${H.run.buckets} bucket${H.run.buckets > 1 ? 's' : ''}, ${H.run.pts} points${H.run.greens ? `, ${H.run.greens} green` : ''}.`, 'good');
    g.save?.();
  }
  give() { const B = this.ball; B.state = 'held'; B.t = 0; B.vel.set(0, 0, 0); }

  // ---------- frame (before the player update): input, body, pose ----------
  update(dt) {
    const g = this.g, P = g.player;
    this.animHoop(dt);
    this.dunkCam(dt);
    if (!this.on) {
      this.stepBall(dt);
      g.prompt(this.near() && !this.busy(), 'Hoop', () => this.start());
      return;
    }
    if (this.busy() || P.hearts <= 0) { this.stop(true); return; }
    const H = this.on, inp = g.input, B = this.ball;
    H.t += dt;
    const sk = this.skillStick(dt);
    // leaving: grab (in a contest: back to the card), or walking well off the court
    if (inp.take('grab', 0.1)) { if (H.mode && H.mode !== 'open' && H.st !== 'pick') this.endGame(true); else this.stop(); return; }
    if (H.st === 'pick' || H.st === 'result') {
      if (H.st === 'pick') this.stepPick(); else if (H.t > 2.6) this.pickOpen();
      H.vx = H.vz = 0; H.y = 0; P.pos.set(H.x, this.groundY ?? 0, H.z); P.yaw = H.face = dampAngle(H.face, rimYawOf(H), 6, dt);
      this.pose(dt); this.stepBall(dt); this.hudText(); return;
    }
    this.stepGame(dt);
    const outX = Math.max(COURT.x0 - H.x, H.x - COURT.x1, 0), outZ = Math.max(COURT.z0 - H.z, H.z - COURT.z1, 0);
    if (Math.hypot(outX, outZ) > 4) { this.stop(); return; }
    const has = B.state === 'held';
    const w = P.wish(), wl = Math.min(1, Math.hypot(w.x, w.z));
    const toRx = HOOP.x - H.x, toRz = HOOP.z - H.z, dR = Math.hypot(toRx, toRz) || 1, rimYaw = Math.atan2(toRx, toRz);
    const sprint = !!inp.held.sprint || inp.trigR > 0.5;
    // ----- states -----
    if (H.st === 'free' || H.st === 'catch') {
      if (H.st === 'catch' && H.t > 0.22) H.st = 'free';
      const top = sprint ? SPRINT : RUN;
      const tvx = w.x * top, tvz = w.z * top;
      H.vx = approachV(H.vx, tvx, ACC * dt); H.vz = approachV(H.vz, tvz, ACC * dt);
      const sp = Math.hypot(H.vx, H.vz);
      if (sp > 0.4) H.face = dampAngle(H.face, Math.atan2(H.vx, H.vz), 14, dt);
      else if (has) H.face = dampAngle(H.face, rimYaw, 4, dt);
      const fl = H.y <= 0 ? this.takeFlick() : null, glass = B.state === 'glass' && B.t > 0.22 && dR < 5.6 && H.y <= 0;
      if (glass && (fl === 'U' || inp.take('trick', 0.12) || inp.take('jump', 0.12))) this.startFinish(dR, Math.max(sp, 3), w, 'oop');
      else if (has && fl) this.skillMove(fl, dR, sp, w, wl, rimYaw);
      else if (has && inp.take('manual', 0.12)) this.offGlass(dR);
      else if (has && inp.pressed('trick', 0.12)) { inp.consume('trick'); this.shootOrFinish(dR, sp, w); }
      else if (has && inp.take('jump', 0.12)) this.startMove(w, wl, rimYaw);
      else if (!has && inp.take('jump', 0.12) && H.y <= 0) { H.st = 'jump'; H.t = 0; H.vy = 6.2; }
      else if (inp.take('grind', 0.12) && H.y <= 0) { H.st = 'celeb'; H.t = 0; H.cel = { style: pick(CELEBS), dur: 1.7 }; this.call(H.cel.style === 'shh' ? 'SHHH' : 'COOKING', '#f2c14e'); }
    } else if (H.st === 'jump') {
      H.vx *= Math.exp(-2 * dt); H.vz *= Math.exp(-2 * dt);
      if (H.y <= 0 && H.t > 0.1) { H.st = 'free'; H.t = 0; }
    } else if (H.st === 'move') this.stepMove(dt, w, rimYaw);
    else if (H.st === 'shoot') this.stepShot(dt, rimYaw);
    else if (H.st === 'hop') this.stepHop(dt, w);
    else if (H.st === 'toss') { H.vx *= Math.exp(-5 * dt); H.vz *= Math.exp(-5 * dt); if (H.t > 0.3) { H.st = 'free'; H.t = 0; } }
    else if (H.st === 'float') this.stepFloat(dt, rimYaw);
    else if (H.st === 'hold') { H.vx *= Math.exp(-12 * dt); H.vz *= Math.exp(-12 * dt); H.face = dampAngle(H.face, rimYaw, 10, dt); if (H.t > 0.4 || (H.t > 0.12 && (wl > 0.4 || sk.dir))) { H.st = 'free'; H.t = 0; } }
    else if (H.st === 'fake') { H.vx *= Math.exp(-10 * dt); H.vz *= Math.exp(-10 * dt); if (H.t > 0.6) { H.st = 'free'; H.t = 0; } }
    else if (H.st === 'finish') this.stepFinish(dt);
    else if (H.st === 'celeb') { H.vx *= Math.exp(-10 * dt); H.vz *= Math.exp(-10 * dt); if (H.t > H.cel.dur || (wl > 0.5 && H.t > 0.5)) { H.st = 'free'; H.t = 0; } }
    // ----- body physics: flat court, a jump arc for whatever is airborne -----
    if (H.st !== 'finish' && H.st !== 'shoot' && H.st !== 'hop' && H.st !== 'float') {
      if (H.y > 0 || H.vy > 0) { H.vy -= G * 1.25 * dt; H.y = Math.max(0, H.y + H.vy * dt); if (H.y === 0) H.vy = 0; }
    }
    H.x += H.vx * dt; H.z += H.vz * dt;
    // the pole: walk round it
    const pdx = H.x - HOOP.x, pdz = H.z - (BASE_Z + 0.25), pd = Math.hypot(pdx, pdz);
    if (pd < 0.42) { H.x = HOOP.x + pdx / (pd || 1) * 0.42; H.z = BASE_Z + 0.25 + pdz / (pd || 1) * 0.42; }
    H.sp = Math.hypot(H.vx, H.vz);
    H.ph += dt * (H.sp * 1.9 + 0.01);
    // the player body follows (locked: Player.animate draws Kip where we put him)
    P.pos.set(H.x, H.y + (this.groundY ?? 0), H.z); P.yaw = H.face;
    this.pose(dt);
    this.stepBall(dt);
    this.hudText();
  }
  // after the player update: hands are posed now, so a held ball can sit in a palm
  late(dt) {
    const g = this.g, P = g.player;
    if (this.on) { P.vel.set(this.on.vx, this.on.vy, this.on.vz); g.prompts.length = 0; this.camAssist(dt); }
    this.placeBall(dt); this.moxSync(dt); this.stepSpent(dt); this.markers(dt);
  }
  camAssist(dt) {
    const c = this.g.camRig, H = this.on; if (!c) return; // the right stick is the skill stick here, so the camera always keeps itself
    // keep the rim in the shot: swing round behind Kip, facing the hoop
    const rimYaw = Math.atan2(HOOP.x - H.x, HOOP.z - H.z);
    if (c.yaw !== undefined) c.yaw = dampAngle(c.yaw, rimYaw, 1.6, dt);
    if (c.pitch !== undefined) c.pitch = damp(c.pitch, 0.22, 1.2, dt);
  }

  // ---------- shooting ----------
  shootOrFinish(dR, sp, w, stick) {
    const H = this.on;
    const inbound = (H.vx * (HOOP.x - H.x) + H.vz * (HOOP.z - H.z)) / dR > 1.6;
    if (dR < 1.7 || (dR < 3.6 && inbound && sp > 2.2)) { this.startFinish(dR, sp, w); return; }
    // off a step-back (or a moonwalk / snatch) inside 0.45 s: the step-back jumper, fading away
    const step = H.st === 'free' && H.lastMv && /stepback|moonwalk|snatch/.test(H.lastMv.id) && H.t - H.lastMv.at < 0.45;
    H.st = 'shoot'; H.t = 0; const d = Math.hypot(HOOP.x - H.x, HOOP.z - H.z);
    H.shot = { rel: JUMPER.rel, held: null, released: false, fade: step ? 1 : 0, step, kind: d > ARC || Math.abs(H.x - HOOP.x) > 6.6 && H.z > HOOP.z - 1.6 ? 'three' : d > 3.2 ? 'mid' : 'close',
      gf: sp > 2 ? 1 + Math.floor(Math.random() * 2) : [0, 3, 0, 2][Math.floor(Math.random() * 4)], ft: Math.floor(Math.random() * 4), ld: Math.floor(Math.random() * 3), n: Math.random(), stick: stick || null };
    if (step) this.call('STEP-BACK', '#f2c14e');
  }
  stepShot(dt, rimYaw) {
    const H = this.on, s = H.shot, inp = this.g.input;
    H.face = dampAngle(H.face, rimYaw, 16, dt);
    H.vx *= Math.exp(-9 * dt); H.vz *= Math.exp(-9 * dt);
    if (s.fade && H.t < 0.5) { const back = s.step ? 1.6 : 1.2; H.vx = -Math.sin(rimYaw) * back; H.vz = -Math.cos(rimYaw) * back; }
    const holding = s.stick ? !!this.sk.dir && this.sk.dir[0] === s.stick : inp.held.trick;
    if (!s.released && (!holding || H.t > s.rel * 1.7)) {
      s.held = H.t; s.released = true;
      if (H.t < 0.11) { H.st = 'fake'; H.t = 0; H.shot = null; this.call('PUMP FAKE', '#fff'); return; }
      this.release();
    }
    // the jump: up from the dip, at the top on the release
    const u = H.t / s.rel; H.y = u > 0.7 && u < 1.6 ? Math.sin(Math.PI * (u - 0.7) / 0.9) * 0.42 : 0;
    if (u > 1.75) { H.st = 'free'; H.t = 0; H.shot = null; H.y = 0; }
  }
  release() {
    const H = this.on, s = H.shot, g = this.g, B = this.ball;
    const err = (s.held - s.rel) / s.rel, e = Math.abs(err), d = Math.hypot(HOOP.x - H.x, HOOP.z - H.z); s.err = err;
    const green = e <= WIN;
    let base = s.kind === 'three' ? 0.53 : s.kind === 'mid' ? 0.63 : 0.72;
    if (s.fade) base -= 0.05 * 0.4; if (d > 7.6) base -= (d - 7.6) * 0.09; base += 0.03; // wide open
    let prob = green ? (d > 7.6 ? Math.max(0.3, 1 - (d - 7.6) * 0.12) : 1) : base * Math.max(0.12, 1 - (e - WIN) / 0.38 * 0.75) * (e < WIN * 2.2 ? 1.12 : 1);
    if (d > 13) prob = Math.min(prob, 0.09 + (green ? 0.06 : 0));
    const make = Math.random() < prob;
    s.green = green; s.make = make;
    this.handPos(B.pos, 'R'); B.pos.y += 0.1;
    this.launch(make, s.kind === 'three' ? 3 : 2, green && make, JUMPER.arc, s.kind, err);
    B.atSpot = this.atSpot();
    const lbl = green ? 'GREEN' : e < WIN * 2.2 ? (err < 0 ? 'Slightly early' : 'Slightly late') : err < 0 ? (e > 0.45 ? 'Very early' : 'Early') : (e > 0.45 ? 'Very late' : 'Late');
    this.call(lbl, green ? '#33ff88' : '#fff'); this.meterShow(s.held / s.rel, green);
    g.audio.noise(0.12, 900, 0.05, 'bandpass');
  }
  // GOT NEXT's launch: a make flies to the rim's middle, a miss to a spot on the iron; a shooter's arc about 47 degrees
  launch(make, pts, green, arc, kind, err = 0) {
    const B = this.ball, H = this.on;
    B.state = 'shot'; B.t = 0; B.made = false; B.atSpot = false; B.make = make; B.pts = pts; B.green = green; B.kind = kind; B.err = err; B.roll = null; B.rolled = false; B.air = false;
    B.sx = H.x - HOOP.x; B.sz = H.z - HOOP.z;
    const d = Math.hypot(B.pos.x - HOOP.x, B.pos.z - HOOP.z);
    let ex = 0, ez = 0; if (!make) { const a = rnd(0, 6.283), r = rnd(0.32, 0.384); ex = Math.cos(a) * r; ez = Math.sin(a) * r * 0.8; }
    if (!make && Math.abs(err) > 0.42 && kind !== 'close' && d > 2.5) { const sl = Math.hypot(B.sx, B.sz) || 1, r = rnd(0.8, 1.05), j = rnd(-0.3, 0.3); ex = B.sx / sl * r - B.sz / sl * j; ez = B.sz / sl * r + B.sx / sl * j; B.air = true; }
    B.tx = HOOP.x + ex; B.tz = HOOP.z + ez;
    B.T = clamp(0.48 + d * 0.085, 0.42, 1.5) * (0.9 + 0.1 * arc);
    if (d > 3 && kind !== 'close') { const dy = HOOP.y + 0.06 - B.pos.y, ang = (47 + (arc - 1) * 10) * Math.PI / 180; B.T = clamp(Math.sqrt(Math.max(0.05, 2 * (Math.tan(ang) * d - dy) / G)), 0.6, 1.7); }
    B.vel.set((B.tx - B.pos.x) / B.T, (HOOP.y + 0.06 - B.pos.y + 0.5 * G * B.T * B.T) / B.T, (B.tz - B.pos.z) / B.T);
  }

  // ---------- finishing: dunks (driving) and layups (walking in) ----------
  // via: 'stick' (the skill stick's push to the rim: a basic package from the approach), 'oop' (his own lob off the glass), or the button (the flashy list, in turn)
  startFinish(dR, sp, w, via) {
    const H = this.on, g = this.g;
    const ux = (HOOP.x - H.x) / dR, uz = (HOOP.z - H.z) / dR, lat = w.x * uz - w.z * ux;
    const dunk = sp > 2.4 || dR > 1.9 || H.mode === 'dunk' || via === 'oop';
    const f = { dunk, u: 0, x0: H.x, z0: H.z, released: false, euro: 0, sp, dR, via, hang: 0, oop: via === 'oop' };
    if (dunk) {
      if (via === 'stick' || via === 'oop') {
        // how he comes in picks it: along the baseline it is a reverse, across the lane a lean, the faster the bigger
        const base = H.z > HOOP.z - 0.9 && Math.abs(H.x - HOOP.x) > 1.0, n = (H.basicI = (H.basicI || 0) + 1);
        f.style = via === 'oop' ? (n % 2 ? 'twohand' : 'cock') : base ? 'reverse' : Math.abs(lat) > 0.6 && sp > 2 ? 'lean' : sp > 5.6 ? 'hammer' : sp > 3.8 ? (n % 2 ? 'cock' : 'onehand') : sp < 2.4 ? (n % 2 ? 'hangtwo' : 'twohand') : 'onehand';
        f.name = (via === 'oop' ? 'Off The Glass: ' : '') + BASIC[f.style];
      } else { const D = DUNKS[H.dunkI++ % DUNKS.length]; f.style = D[0]; f.name = D[1]; f.flashy = true; }
      f.dur = f.style === 'squat' || f.style === 'clutch' ? 1.45 : 1.3; f.peak = 1.72;
    }
    else { const L = LAYUPS[H.layI++ % LAYUPS.length]; f.kind = L[0]; f.name = L[1]; f.dur = f.kind === 'hang' || f.kind === 'under' ? 1.05 : 0.9; f.peak = 0.95; if (Math.abs(lat) > 0.55) { f.euro = Math.sign(lat); f.kind = 'lay'; f.name = 'Euro Step'; } }
    // where he goes up to: just in front of the rim, on his side of it
    const st = dunk ? 0.32 : 0.55; f.x1 = HOOP.x - ux * st; f.z1 = HOOP.z - uz * st; f.yaw = Math.atan2(ux, uz);
    H.st = 'finish'; H.t = 0; H.fin = f; H.vx = H.vz = 0;
    this.call(f.name.toUpperCase(), '#7de3ff');
    g.audio.tone(220, 330, 0.1, 'triangle', 0.1);
  }
  stepFinish(dt) {
    const H = this.on, f = H.fin, B = this.ball, g = this.g;
    f.u = clamp(H.t / f.dur, 0, 1); const u = f.u;
    if (f.dunk) {
      // a flick on the way up changes the dunk (once); holding the stick (or X) on the rim hangs there
      const fl = this.takeFlick();
      if (fl && !f.mod && u > 0.12 && u < 0.45 && !f.oop) { const M = AIRMOD[fl]; if (M && M[0] !== f.style) { f.style = M[0]; f.name = M[1]; f.mod = true; f.dur = f.style === 'clutch' ? 1.45 : f.dur; this.call(f.name.toUpperCase(), '#ff5fb0'); g.audio.tone(330, 520, 0.08, 'triangle', 0.1); } }
      if (u > 0.74 && u < 0.86 && f.hang < 0.7 && (this.sk.dir || g.input.held.trick)) { f.hang += dt; H.t -= dt; f.u = clamp(H.t / f.dur, 0, 1); if (f.hang > 0.2 && !f.hangCall) { f.hangCall = true; this.call('HANGING', '#fff'); } this.rimT = Math.max(this.rimT, 0.12); }
      // his lob: he meets it at the top on the way up
      if (f.oop && B.state !== 'held' && u > 0.42) { B.state = 'held'; B.t = 0; this.thump(0.3); }
      // gather (0..0.2), up (to 0.72: the slam), hang on the rim (to 0.88), drop
      const up = clamp((u - 0.2) / 0.52, 0, 1), k = smooth(clamp(u / 0.72, 0, 1));
      // reach: whatever the arms are doing in this dunk, steer the flight so the slamming hand (with the ball)
      // arrives over the rim at the slam and grabs its front edge while he hangs. Measured off the hand each
      // frame, so every style, with Kip's short arms, really gets there (it used to stop 30-50 cm under the
      // rim and the ball jumped into the hoop by itself)
      const c = f.c || (f.c = [0, 0, 0]), hs = this.slamHand(f), wR = u < 0.72 ? smooth(clamp((u - 0.28) / 0.36, 0, 1)) : u < 0.88 ? 1 : 0;
      if (wR > 0 && this.g.kip) {
        const hp = this.handPos(V3(), hs[0]); if (hs[1]) hp.lerp(this.handPos(V3(), hs[1]), 0.5);
        const ux = Math.sin(f.yaw), uz = Math.cos(f.yaw), pre = u < 0.72;
        // over the rim with the ball (the ball rides ~5 cm under the wrist), then the wrist on the front of the rim
        const want = pre ? V3(HOOP.x - ux * 0.06, HOOP.y + 0.2, HOOP.z - uz * 0.06) : V3(HOOP.x - ux * RIM_R, HOOP.y + 0.04 - 2 * RIM_R * Math.sin(this.rimA), HOOP.z - uz * RIM_R) // the front of the rim, bent down under him;
        const r = Math.min(1, (u > 0.6 ? 22 : 12) * dt) * wR;
        c[0] = clamp(c[0] + (want.x - hp.x) * r, -0.7, 0.7); c[1] = clamp(c[1] + (want.y - hp.y) * r, -0.3, 1.1); c[2] = clamp(c[2] + (want.z - hp.z) * r, -0.7, 0.7);
      } else if (u >= 0.88) { const d = Math.exp(-7 * dt); c[1] *= d; }
      H.x = lerp(f.x0, f.x1, k) + c[0]; H.z = lerp(f.z0, f.z1, k) + c[2];
      H.y = (u < 0.72 ? Math.sin(up * Math.PI / 2) * f.peak : u < 0.88 ? f.peak - 0.12 : (f.peak - 0.12) * (1 - smooth((u - 0.88) / 0.12))) + c[1] * (u < 0.88 ? 1 : 1 - smooth((u - 0.88) / 0.12));
      // the flashy ones trail sparks off the ball on the way up
      if (f.flashy && u > 0.3 && u < 0.72 && Math.random() < 0.6) g.fx?.sparks?.(B.pos, V3(0, 1, 0), 1);
      H.face = (f.style === 'three60' || f.style === 'wind360') && u > 0.2 && u < 0.72 ? f.yaw + up * Math.PI * 2 : dampAngle(H.face, f.style === 'reverse' && u > 0.15 && u < 0.9 ? f.yaw + Math.PI : f.yaw, f.style === 'reverse' ? 9 : 18, dt);
      f.onRim = u > 0.72 && u < 0.88;
      if (!f.released && u >= 0.72) {
        f.released = true; B.pos.set(HOOP.x, HOOP.y + 0.05, HOOP.z); this.score(true, 2, false, 'dunk'); B.state = 'through'; B.t = 0; B.vel.set(0, -4.2, 0); B.made = true;
        if (f.flashy || f.mod) { g.slowBeat = 0.55; g.fx?.burst?.(HOOP.clone(), 0xffe14a, 22, 6); } // the slam hangs in slow motion for a beat
        this.judge(f); this.moxMood('dizzy', 1.2);
        this.rimT = 0.5; this.netT = 0.8; this.rimV += 2.2; this.netV -= 4 * (f.flashy || f.mod ? 1.3 : 1); g.fx?.addShake?.(0.35); g.fx?.burst?.(HOOP.clone(), 0xff8a1f, 14);
        g.audio.noise(0.25, 160, 0.4, 'lowpass'); g.audio.tone(420, 300, 0.25, 'square', 0.08);
      }
    } else {
      const up = clamp((u - 0.15) / 0.6, 0, 1), k = smooth(clamp(u / 0.75, 0, 1));
      const ex = f.euro ? Math.sin(Math.PI * clamp(u / 0.6, 0, 1)) * 0.7 * f.euro : 0, lx = Math.cos(f.yaw) * ex, lz = -Math.sin(f.yaw) * ex;
      H.x = lerp(f.x0, f.x1, k) + lx; H.z = lerp(f.z0, f.z1, k) + lz;
      H.y = Math.sin(up * Math.PI) * f.peak;
      H.face = dampAngle(H.face, f.yaw, 16, dt);
      if (!f.released && u >= 0.62) {
        f.released = true; this.handPos(B.pos, 'R'); B.pos.y += 0.08;
        this.launch(Math.random() < 0.95, 2, false, 1.4, 'close', 0); B.T = Math.max(0.32, B.T * 0.7);
        B.vel.set((B.tx - B.pos.x) / B.T, (HOOP.y + 0.06 - B.pos.y + 0.5 * G * B.T * B.T) / B.T, (B.tz - B.pos.z) / B.T);
      }
    }
    if (u >= 1) { H.st = 'free'; H.t = 0; H.y = 0; H.fin = null; }
  }

  // on the rim his legs carry on swinging under him like a pendulum (forward first, from the run up), dying
  // away; he lets go mid swing and it settles on the way down. Offsets on the hoop clip's joint targets (x)
  hangSwing(dt, H) {
    const f = H.st === 'finish' && H.fin?.dunk ? H.fin : null, S = this._sw || (this._sw = { a: 0, ph: 0 });
    if (f?.onRim && !f.swung) { f.swung = true; S.a = 0.6; S.ph = 0; }
    if (S.a < 0.01) return null;
    S.ph += dt * 7.5; S.a *= Math.exp(-(f?.onRim ? 1.1 : 4) * dt);
    const x = Math.sin(S.ph) * S.a, fw = Math.max(0, x); // x > 0: legs forward
    return { hpR: -x, hpL: -x * 0.9, knR: fw * 0.7 + 0.1 * S.a, knL: fw * 0.6 + 0.1 * S.a, hips: x * 0.25, spine: -x * 0.15, anR: -fw * 0.3, anL: -fw * 0.3 };
  }
  // the dunk camera: a named dunk (or an air move, or a long hang) cuts to a side-on shot of the rim, from
  // the side the camera already watches from; it holds through the landing and eases back to the follow cam
  dunkCam(dt) {
    const g = this.g, rig = g.camRig; if (!rig?.shot || g.shopCard?.holds) return; // (a shop counter has the shot: js/wardrobe.js)
    const H = this.on, f = H?.st === 'finish' ? H.fin : null, sh = rig.shot;
    const big = f && f.dunk && (f.flashy || f.mod || f.hang > 0.2);
    if (big) {
      const ux = Math.sin(f.yaw), uz = Math.cos(f.yaw), px = uz, pz = -ux; // the approach and square to it
      if (!f.camSide) { const c = g.camera.position; f.camSide = (c.x - HOOP.x) * px + (c.z - HOOP.z) * pz >= 0 ? 1 : -1; }
      const look = V3(HOOP.x - ux * 0.7, 2.25, HOOP.z - uz * 0.7), sd = f.camSide;
      const dir = V3(px * sd * 3.9 - ux * 1.6, 0.05, pz * sd * 3.9 - uz * 1.6), L = dir.length(); dir.multiplyScalar(1 / L);
      const room = Math.min(L, (g.world.raycast?.(look, dir, L + 0.3) ?? L + 0.3) - 0.3);
      this._dc = { pos: look.clone().addScaledVector(dir, Math.max(1.6, room)), look, hold: 0.55 };
      // follow Kip a little up and down, so the jump reads against the board
      this._dc.look.y = lerp(2.25, H.y + 1.3, 0.35);
    } else if (this._dc) this._dc.hold -= dt;
    const want = this._dc && (big || this._dc.hold > 0) ? 1 : 0;
    sh.w = damp(sh.w, want, want ? 5 : 2.6, dt); if (sh.w < 0.002 && !want) { sh.w = 0; this._dc = null; }
    if (this._dc) { sh.pos.copy(this._dc.pos); sh.look.lerp(this._dc.look, sh.w > 0.05 ? Math.min(1, 8 * dt) : 1); }
  }

  // ---------- the skill stick (GOT NEXT's two-stick handle) ----------
  // The right stick: a flick from neutral is a move, a half circle is a spin, pulled down and held is the jumper,
  // pushed up attacks the rim. A flick waits 0.3 s for a state that can use it. While hooping the camera keeps itself.
  skillStick(dt) {
    const inp = this.g.input, S = this.sk || (this.sk = { dir: null, flick: null, buf: null, bufT: 0, a: null, hist: [], now: 0 });
    const x = inp.skill?.x || 0, y = inp.skill?.y || 0, m = Math.hypot(x, y);
    inp.look.x = inp.look.y = 0;
    S.now += dt;
    const d = (S.dir ? m > 0.35 : m > 0.55) ? dir8(x, y) : null;
    let fl = d && !S.dir ? d : null;
    S.dir = d;
    // rotation: how far round the stick has gone in the last 0.45 s
    if (m > 0.6) {
      const a = Math.atan2(y, x);
      if (S.a !== null) { let da = a - S.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; S.hist.push([S.now, da]); }
      S.a = a;
      while (S.hist.length && S.now - S.hist[0][0] > 0.45) S.hist.shift();
      const rot = S.hist.reduce((t, h) => t + h[1], 0);
      if (Math.abs(rot) > 2.3) { fl = 'SPIN'; S.spinDir = Math.sign(rot); S.hist.length = 0; }
    } else { S.a = null; S.hist.length = 0; }
    if (fl) { S.buf = fl; S.bufT = 0.3; } else if ((S.bufT -= dt) <= 0) S.buf = null;
    S.flick = fl;
    return S;
  }
  takeFlick() { const S = this.sk; if (!S || !S.buf) return null; const f = S.buf; S.buf = null; return f; }
  // a flick with the ball, from the free dribble
  skillMove(fl, dR, sp, w, wl, rimYaw) {
    const H = this.on, cam = this.g.camRig, f = cam.forward(), r = cam.right();
    // the flick as a direction on the floor, the way the left stick's wish is
    const sx = this.g.input.skill.x, sy = this.g.input.skill.y, sw = V3(f.x * -sy + r.x * sx, 0, f.z * -sy + r.z * sx);
    if (fl === 'SPIN') { const S = this.sk; sw.set(Math.cos(H.face) * -S.spinDir, 0, -Math.sin(H.face) * -S.spinDir); this.startMove(sw, 1, rimYaw, 'diag'); return; }
    if (fl === 'D') { if (dR < 1.7) this.startFinish(dR, sp, w, 'stick'); else this.shootOrFinish(dR, 0, w, 'D'); return; }
    if (fl === 'U') { this.attack(dR, sp, w); return; }
    const fam = fl === 'L' || fl === 'R' ? 'side' : fl === 'DL' || fl === 'DR' ? 'back' : 'diag';
    this.startMove(sw, 1, rimYaw, fam);
  }
  // pushed up: at the rim it is the finish; flying in from a step or two out, a hop step to it; floater range, the floater; further, a hop into the jumper; from deep, a burst at the rim
  attack(dR, sp, w) {
    const H = this.on, ux = (HOOP.x - H.x) / dR, uz = (HOOP.z - H.z) / dR, inb = H.vx * ux + H.vz * uz;
    if (dR < 1.9 || (dR < 3.8 && inb > 2.2)) { this.startFinish(dR, Math.max(sp, inb), w, 'stick'); return; }
    if (dR <= 5.6 && inb > 3.2) { this.startHop('finish', 1.7); return; }
    if (dR <= 5.4) { this.startFloat(); return; }
    if (dR <= 7.8) { this.startHop('shot', 0.45); return; }
    H.vx = ux * 7.2; H.vz = uz * 7.2; H.face = Math.atan2(ux, uz); this.call('ATTACK', '#f2c14e');
    this.g.audio.tone(140, 200, 0.06, 'sine', 0.2);
  }
  startHop(then, len) {
    const H = this.on, dR = Math.hypot(HOOP.x - H.x, HOOP.z - H.z) || 1, ux = (HOOP.x - H.x) / dR, uz = (HOOP.z - H.z) / dR;
    H.hop = { then, u: 0, x0: H.x, z0: H.z, x1: H.x + ux * len, z1: H.z + uz * len, sp: Math.hypot(H.vx, H.vz) };
    H.st = 'hop'; H.t = 0; H.vx = H.vz = 0; H.face = Math.atan2(ux, uz); this.call('HOP STEP', '#f2c14e');
    this.g.audio.tone(180, 140, 0.05, 'sine', 0.2);
  }
  stepHop(dt, w) {
    const H = this.on, h = H.hop; h.u = clamp(H.t / HOP_T, 0, 1);
    const k = smooth(clamp(h.u / 0.72, 0, 1)); H.x = lerp(h.x0, h.x1, k); H.z = lerp(h.z0, h.z1, k);
    H.y = h.u < 0.72 ? Math.sin(Math.PI * h.u / 0.72) * 0.26 : 0;
    if (h.u >= 1) {
      H.y = 0; H.hop = null; H.t = 0;
      // still pushing up (or X held): straight up into it; let go: the gather, ball on the hip, triple threat
      const go = (this.sk.dir && this.sk.dir[0] === 'U') || this.g.input.held.trick, dR = Math.hypot(HOOP.x - H.x, HOOP.z - H.z) || 1;
      if (go && h.then === 'finish') this.startFinish(dR, Math.max(h.sp, 3), w, 'stick');
      else if (go) { H.st = 'free'; this.shootOrFinish(dR, 0, w, this.g.input.held.trick && !(this.sk.dir && this.sk.dir[0] === 'U') ? null : 'U'); H.shot && (H.shot.hop = true); }
      else { H.st = 'hold'; this.thump(0.25); }
    }
  }
  // the floater: one-handed, high and soft, released off the stick (let go) or by itself at the top
  startFloat() {
    const H = this.on; H.st = 'float'; H.t = 0; H.fl = { released: false }; H.vx *= 0.4; H.vz *= 0.4; this.call('FLOATER', '#7de3ff');
  }
  stepFloat(dt, rimYaw) {
    const H = this.on, F = H.fl;
    H.face = dampAngle(H.face, rimYaw, 14, dt); H.vx *= Math.exp(-6 * dt); H.vz *= Math.exp(-6 * dt);
    H.y = Math.sin(Math.PI * clamp(H.t / 0.62, 0, 1)) * 0.38;
    const holding = (this.sk.dir && this.sk.dir[0] === 'U') || this.g.input.held.trick;
    if (!F.released && (!holding || H.t > FLOAT_REL * 1.7)) {
      F.released = true; const err = (H.t - FLOAT_REL) / FLOAT_REL, e = Math.abs(err), green = e <= WIN * 1.2, B = this.ball;
      const make = Math.random() < (green ? 0.97 : 0.6 * Math.max(0.2, 1 - (e - WIN) / 0.5));
      this.handPos(B.pos, 'R'); B.pos.y += 0.12;
      this.launch(make, 2, green && make, 1.7, 'mid', err); B.atSpot = this.atSpot();
      this.call(green ? 'GREEN' : err < 0 ? 'Early' : 'Late', green ? '#33ff88' : '#fff'); this.meterShow(H.t / FLOAT_REL, green);
    }
    if (H.t > 0.66) { H.st = 'free'; H.t = 0; H.y = 0; H.fl = null; }
  }
  // LT with the ball: a lob off the backboard to himself; go up for it (push up, X or A) and it is an alley-oop
  offGlass(dR) {
    const H = this.on, B = this.ball, T = clamp(0.42 + dR * 0.05, 0.45, 0.8);
    this.handPos(B.pos, 'R'); B.pos.y += 0.15;
    const tx = HOOP.x + rnd(-0.12, 0.12), ty = HOOP.y + 0.62, tz = BOARD_Z - BALL_R;
    B.state = 'glass'; B.t = 0; B.hit = false; B.made = false; B.vel.set((tx - B.pos.x) / T, (ty - B.pos.y + 0.5 * G * T * T) / T, (tz - B.pos.z) / T);
    H.st = 'toss'; H.t = 0;
    this.call('OFF THE GLASS', '#ff5fb0'); this.g.audio.noise(0.1, 900, 0.05, 'bandpass');
  }

  // ---------- dribble moves ----------
  startMove(w, wl, rimYaw, force) {
    const H = this.on, fx = Math.sin(H.face), fz = Math.cos(H.face);
    const fw = w.x * fx + w.z * fz, lat = w.x * fz - w.z * fx;
    let fam, side = 0;
    if (force) { fam = force; side = lat > 0 ? -1 : lat < 0 ? 1 : 0; }
    else if (wl < 0.35) fam = 'hesi';
    else if (fw < -0.5) fam = 'back';
    else if (Math.abs(lat) > 0.5 && fw < 0.55) { fam = 'side'; side = lat > 0 ? -1 : 1; }
    else if (Math.abs(lat) > 0.3) { fam = 'diag'; side = lat > 0 ? -1 : 1; }
    else fam = 'hesi';
    const id = fam === 'hesi' ? 'hesi' : fam === 'side' ? SIDE[H.mvIdx.side++ % SIDE.length] : fam === 'back' ? BACK[H.mvIdx.back++ % BACK.length] : DIAG[H.mvIdx.diag++ % DIAG.length];
    const m = MOVES[id];
    // which way it goes: a crossover takes the ball to the other hand, the way the stick went
    if (m.swap) side = side || (H.hand === 'R' ? -1 : 1);
    H.mv = { id, m, u: 0, side: side || 1, from: H.hand, to: m.swap ? (side > 0 ? 'L' : 'R') : H.hand, f0: H.face, wx: w.x, wz: w.z };
    if (m.swap && H.mv.to === H.hand) H.mv.to = H.hand === 'R' ? 'L' : 'R';
    H.st = 'move'; H.t = 0; this.call(m.n.toUpperCase(), '#f2c14e');
    this.g.audio.tone(160, 120, 0.06, 'sine', 0.2);
  }
  stepMove(dt, w, rimYaw) {
    const H = this.on;
    // a half circle on the skill stick early in a move turns it into the spin (the circle starts with a flick)
    if (this.sk?.buf === 'SPIN' && !MOVES[H.mv.id].spin && H.mv.u < 0.55) { this.takeFlick(); H.st = 'free'; H.mv = null; this.skillMove('SPIN', 9, 0, w, 1, rimYaw); return; }
    const mv = H.mv, m = mv.m; mv.u = clamp(H.t / m.dur, 0, 1);
    const fx = Math.sin(mv.f0), fz = Math.cos(mv.f0), rx = fz, rz = -fx; // forward, and Kip's left (+side goes left)
    let vx = 0, vz = 0;
    if (m.back) { const k = Math.sin(Math.PI * mv.u) * m.back * 2.2; vx = -fx * k; vz = -fz * k; }
    else if (m.swap || mv.id === 'inout') { const k = mv.u > 0.3 ? Math.sin(Math.PI * (mv.u - 0.3) / 0.7) * 3.2 : 0; vx = rx * mv.side * k + fx * k * 0.5; vz = rz * mv.side * k + fz * k * 0.5; if (mv.id === 'inout') { vx *= 0.25; vz *= 0.25; } }
    else if (m.spin) { const k = 3.4; vx = (fx + rx * mv.side * 0.6) * k; vz = (fz + rz * mv.side * 0.6) * k; H.face = mv.f0 + mv.side * (m.spin < 1 ? Math.sin(Math.PI * mv.u) * Math.PI * 0.55 : smooth(mv.u) * Math.PI * 2); } // the half spin: round to the side and back (a fake), no snap
    else { vx = H.vx * 0.2; vz = H.vz * 0.2; } // hesi: stop on a dime
    H.vx = damp(H.vx, vx, 20, dt); H.vz = damp(H.vz, vz, 20, dt);
    if (mv.u >= 1) {
      // out of it: the burst, the way the stick says (or straight on)
      const wl = Math.hypot(w.x, w.z), b = m.burst * 0.8;
      if (wl > 0.3) { H.vx = w.x / wl * b; H.vz = w.z / wl * b; } else if (mv.id !== 'hesi') { H.vx = (m.back ? -fx : fx) * 1.2; H.vz = (m.back ? -fz : fz) * 1.2; }
      if (m.swap || m.spin || (mv.id === 'hesi' && mv.top)) this.dribU = 0; // the ball is at the hand: the dribble picks up from there
      // a quick X right out of a step-back is the step-back jumper (shootOrFinish reads lastMv: H.t counts from here)
      H.hand = mv.to; H.lastMv = { id: mv.id, at: 0 }; H.st = 'free'; H.t = 0; H.mv = null;
    }
    // the trick press during the move: buffer it (the shot comes out as the move ends)
    if (this.g.input.pressed('trick', 0.05) && m.back && mv.u > 0.6) { this.g.input.consume('trick'); H.hand = mv.to; H.lastMv = { id: mv.id, at: H.t }; H.st = 'free'; H.mv = null; this.shootOrFinish(Math.hypot(HOOP.x - H.x, HOOP.z - H.z) || 1, 0, w); }
  }

  // ---------- the pose: a GOT NEXT pose for the state, eased toward like GOT NEXT's applyPose ----------
  pose(dt) {
    const H = this.on, k = this.g.kip, B = this.ball, sp = clamp(H.sp / SPRINT, 0, 1), t = H.t;
    let a = 'idle', o = { prof: PROF };
    if (H.st === 'shoot' && H.shot) { a = 'shoot'; o = { rel: H.shot.rel, prof: PROF, kick: JUMPER.kick, n: H.shot.n, gf: H.shot.gf, ft: H.shot.ft, ld: H.shot.ld, fadeA: H.shot.fade, fadeS: 0 }; }
    else if (H.st === 'fake') { a = 'fake'; o = { rel: 0.6, prof: PROF }; }
    else if (H.st === 'finish' && H.fin) { const f = H.fin; a = f.dunk ? 'dunk' : 'layup'; o = f.dunk ? { u: f.u, style: f.style, onRim: f.onRim } : { u: f.u, kind: f.kind, euro: f.euro }; }
    else if (H.st === 'move' && H.mv) { a = 'move'; o = { kind: H.mv.id, u: H.mv.u, side: H.mv.side, hand: H.mv.from }; }
    else if (H.st === 'celeb') { a = 'celeb'; o = { style: H.cel.style }; }
    else if (H.st === 'hop' && H.hop) { a = 'hop'; o = { u: H.hop.u }; }
    else if (H.st === 'hold') { a = 'hold'; o = {}; }
    else if (H.st === 'float') { a = 'floater'; o = {}; }
    else if (H.st === 'toss') { a = 'pass'; o = { pk: 'lob' }; }
    else if (H.st === 'jump') { a = 'jump'; o = {}; }
    else if (H.st === 'catch') { a = 'catch'; o = {}; }
    else if (H.st === 'pick') { a = 'catch'; o = {}; }
    else if (H.st === 'result') { a = 'celeb'; o = { style: H.cel?.style || 'shrug' }; }
    else if (B.state === 'held') { a = 'dribble'; o = { sp, ph: H.ph, dr: this.dr || 0, hand: H.hand, prof: PROF }; }
    else if (H.sp > 0.4) { a = 'run'; o = { sp, ph: H.ph, prof: PROF }; }
    const tgt = poseOf(a, a === 'idle' || a === 'celeb' ? this.g.kip.time : H.st === 'pick' ? Math.min(t, 0.3) : t, o);
    // ease each joint toward the target, no faster than a body turns (GOT NEXT's applyPose)
    const C = H.cur || (H.cur = { y: 0 }), r = 1 - Math.exp(-(tgt.rate || 16) * dt);
    const sw = this.hangSwing(dt, H);
    for (const n of ['hips', 'spine', 'chest', 'neck', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL', 'hpR', 'knR', 'anR', 'hpL', 'knL', 'anL']) {
      const tg0 = tgt[n] || [0, 0, 0], o = sw?.[n], tg = o ? [(tg0[0] || 0) + o, tg0[1] || 0, tg0[2] || 0] : tg0, c = C[n] || (C[n] = [0, 0, 0]);
      const mx = (n[0] === 'w' ? 30 : n === 'hips' || n === 'spine' || n === 'chest' ? 14 : 20) * dt * ((tgt.rate || 16) > 60 ? 2 : 1);
      for (let i = 0; i < 3; i++) { let d = (tg[i] - c[i]) * r; d = clamp(d, -mx, mx); c[i] += d; }
    }
    C.y += ((tgt.y || 0) - C.y) * r;
    k.ctx.gn = C;
    // hands: closed round the ball when it is in them
    const ballIn = B.state === 'held' && (H.st !== 'free' || (this.dribU ?? 0) < 0.25 || (this.dribU ?? 0) > 0.85);
    k.ctx.curlR = ballIn && (H.st === 'shoot' || H.st === 'finish' || H.hand === 'R') ? 0.25 : 0.45;
    k.ctx.curlL = ballIn && (H.st === 'shoot' || H.st === 'finish' || H.hand === 'L') ? 0.25 : 0.45;
    k.ctx.hshape = this.handShape(H, B, ballIn);
    // dribbling: the dribbling palm turns face down over the ball (eased in and out by the rig)
    k.ctx.palmDown = B.state === 'held' && H.st === 'free' ? H.hand : (H.st === 'move' && H.mv && !H.mv.m.spin ? H.hand : null);
    k.ctx.smile = H.st === 'celeb' ? 1 : 0.6; k.ctx.mouth = H.st === 'celeb' || (H.st === 'finish' && H.fin?.dunk && H.fin.u > 0.6) ? 0.7 : 0;
    k.ctx.brow = H.st === 'shoot' ? 0.4 : 0;
  }
  // which hand slams in this dunk ([hand, other hand too for two-handers])
  slamHand(f) {
    if (/^(twohand|hangtwo|squat|clutch|reverse)$/.test(f.style)) return ['R', 'L'];
    if (f.style === 'legs') return [f.u > 0.4 ? 'L' : 'R'];
    return ['R'];
  }
  // where the ball sits under a dribbling hand: just under the finger pads (the palm faces down: Kip.palmDown)
  padBall(s, out = V3()) {
    const K = this.g.kip, fg = K.fingers[s]; out.set(0, 0, 0); const v = V3();
    for (let i = 0; i < 3; i++) { out.add(fg[i].b[1].getWorldPosition(v)); }
    out.multiplyScalar(1 / 3); out.y -= BALL_R + 0.01; return out;
  }
  // hand shapes for the moment: [R, L] (null keeps the ball cradle or the loose default)
  handShape(H, B, ballIn) {
    const C = HAND_CELEB;
    if (H.st === 'celeb' || H.st === 'result') { const h = C[H.cel?.style || 'shrug']; return h ? { R: h[0], L: h[1] } : null; }
    if (H.st === 'shoot' && H.shot?.released) return { R: 'flat', L: 'open' }; // the follow-through: wrist snapped, fingers to the rim
    if (H.st === 'finish' && H.fin) { const f = H.fin; if (f.dunk && f.onRim) return { R: 'grip', L: /^(twohand|hangtwo|squat|clutch|reverse)$/.test(f.style) ? 'grip' : 'open' }; if (f.released) return { R: 'open', L: 'open' }; return null; }
    if (H.st === 'float' && H.fl?.released) return { R: 'flat', L: 'open' };
    if ((H.st === 'catch' || H.st === 'pick') && !ballIn) return { R: 'open', L: 'open' };
    if (B.state !== 'held' && H.sp > 0.4) return { R: 'loose', L: 'loose' };
    if (B.state === 'held' && H.st === 'free') return H.hand === 'R' ? { R: 'cup', L: 'loose' } : { L: 'cup', R: 'loose' }; // dribbling: an open, cupped hand on top of the ball
    return null;
  }
  animHoop(dt) {
    this.netT = Math.max(0, this.netT - dt); this.rimT = Math.max(0, this.rimT - dt);
    if (!this.hinge) return;
    // the rim: bent down while he hangs on it, then it springs back past level and settles (a stiff spring)
    const f = this.on?.st === 'finish' ? this.on.fin : null, load = f?.onRim ? 0.11 + Math.min(0.05, f.hang * 0.08) : 0;
    this.rimV += ((load - this.rimA) * 320 - this.rimV * 9) * dt; this.rimA += this.rimV * dt;
    this.hinge.rotation.x = -this.rimA; this.hinge.position.y = HOOP.y - Math.sin(this.rimT * 40) * this.rimT * 0.06;
    // the net: stretched as the ball goes through, and it whips back and forth after (a loose spring)
    this.netV += (-this.netA * 60 - this.netV * 3.2) * dt; this.netA += this.netV * dt;
    const n = this.netT; this.net.scale.set(1 - n * 0.25, 1 + n * 0.45, 1 - n * 0.25); this.net.position.y = -0.21 - n * 0.09;
    this.netP.rotation.x = this.netA + this.rimA * 0.6; // hanging straight down as the rim bends
  }

  // ---------- the ball ----------
  handPos(out, s) { const b = this.g.kip.bones['hand' + s]; b.getWorldPosition(out); return out; }
  stepBall(dt) {
    const B = this.ball, H = this.on, g = this.g; B.t += dt;
    if (B.state === 'rest' || B.state === 'held' || B.state === 'rack') return;
    if (B.state === 'glass') {
      const F = H?.st === 'finish' && H.fin?.oop ? H.fin : null;
      if (F && F.u > 0.18) { const hp = this.handPos(V3(), 'R').lerp(this.handPos(V3(), 'L'), 0.5); B.pos.lerp(hp, 1 - Math.exp(-14 * dt)); return; } // he meets it
      B.vel.y -= G * dt; B.pos.addScaledVector(B.vel, dt);
      if (!B.hit && B.pos.z >= BOARD_Z - BALL_R && B.vel.z > 0) { B.hit = true; B.pos.z = BOARD_Z - BALL_R; B.vel.z *= -0.5; B.vel.x *= 0.5; B.vel.y = Math.max(B.vel.y, 1.6); this.thump(0.6); }
      if (B.pos.y < BALL_R) { B.pos.y = BALL_R; B.vel.y = Math.abs(B.vel.y) * 0.55; B.state = 'loose'; B.t = 0; this.thump(0.5); }
      return;
    }
    if (B.state === 'shot') {
      if (B.roll) { const R = B.roll; R.t += dt; R.a += dt * R.w * (1 - 0.35 * R.t / R.dur); B.pos.set(HOOP.x + Math.cos(R.a) * 0.235, HOOP.y + 0.11, HOOP.z + Math.sin(R.a) * 0.235); if (R.t >= R.dur) { B.roll = null; B.rolled = true; B.t = Math.max(B.t, B.T); } }
      else { B.vel.y -= G * dt; B.pos.addScaledVector(B.vel, dt); }
      if (B.t >= B.T && !B.roll && !B.rolled && !B.air && !B.green && B.kind !== 'close' && Math.random() < (B.make ? 0.1 : Math.abs(B.err) < 0.12 ? 0.3 : 0)) { B.roll = { a: Math.atan2(B.pos.z - HOOP.z, B.pos.x - HOOP.x), w: (Math.random() < 0.5 ? -1 : 1) * rnd(10, 14), t: 0, dur: rnd(0.3, 0.65) }; this.clank(0.5); }
      if (B.t >= B.T && !B.roll) {
        if (B.make) {
          B.state = 'through'; B.t = 0; B.vel.set(B.vel.x * 0.22, Math.min(-3.0, B.vel.y * 0.55), B.vel.z * 0.22); this.netT = 0.75; this.netV -= 2.5;
          if (B.green) { g.audio.tone(880, 1320, 0.18, 'triangle', 0.14); g.audio.tone(1320, 1760, 0.2, 'triangle', 0.1, 0.08); g.fx?.burst?.(HOOP.clone(), 0x33ff88, 18); }
          else g.audio.noise(0.3, 3200, 0.12, 'highpass');
          B.made = true;
          if (B.rolled) this.call('ROLLED IN', '#fff');
          this.score(B.green, B.pts, B.rolled, B.kind); this.moxMood('wow', 1);
          this.resolved(true);
        } else {
          B.state = 'loose'; B.t = 0; B.made = false;
          const sl = Math.hypot(B.sx, B.sz) || 1, ux = B.sx / sl, uz = B.sz / sl, jx = rnd(-0.9, 0.9), lr = 1 + clamp((sl - 4) * 0.08, 0, 0.4), e = B.err;
          if (B.air) { B.vel.set(B.vel.x * 0.35, Math.min(B.vel.y, -1), B.vel.z * 0.35); this.call('AIRBALL', '#8d8d99'); }
          else if (e < -0.1) { const v = rnd(2.2, 3.8) * lr; B.vel.set(ux * v - uz * jx * 0.4, rnd(2.5, 4), uz * v + ux * jx * 0.4); this.call(B.rolled ? 'IN AND OUT' : 'FRONT RIM', '#ff8a1f'); }
          else if (e > 0.1) { const v = rnd(1.0, 2.2) * lr; B.vel.set(-ux * v + jx * 0.6, rnd(3.5, 5.2), -uz * v); this.call(B.rolled ? 'IN AND OUT' : 'BACK IRON', '#ff8a1f'); }
          else { const a = rnd(-1.3, 1.3), s = rnd(1.5, 4.2); B.vel.set(Math.sin(a) * s, rnd(2, 4.5), -Math.abs(Math.cos(a)) * s * 0.9 - 0.3); if (B.rolled) this.call('IN AND OUT', '#ff8a1f'); }
          if (!B.air) { const hx = B.pos.x - HOOP.x, hz = B.pos.z - HOOP.z, hr = Math.hypot(hx, hz); if (hr > 0.05) { B.vel.x += hx / hr * 1.1; B.vel.z += hz / hr * 1.1; } this.clank(1); this.rimT = 0.2; }
          if (H) { H.streak = 0; } this.moxMood('effort', 0.8);
          this.resolved(false);
        }
      }
    } else if (B.state === 'through') {
      B.vel.y -= G * dt; B.pos.addScaledVector(B.vel, dt);
      const inNet = B.pos.y < HOOP.y + 0.1 && B.pos.y > HOOP.y - 0.55;
      if (inNet) { const k = 1 - Math.exp(-18 * dt), dx = B.pos.x - HOOP.x, dz = B.pos.z - HOOP.z, r = Math.hypot(dx, dz), rmax = lerp(0.11, 0.03, clamp((HOOP.y - B.pos.y) / 0.42, 0, 1)); if (r > rmax) { B.pos.x = HOOP.x + dx * rmax / r; B.pos.z = HOOP.z + dz * rmax / r; } B.vel.x *= 1 - k; B.vel.z *= 1 - k; if (B.vel.y < -3.4) B.vel.y = lerp(B.vel.y, -3.4, k); }
      if (B.pos.y < BALL_R) { B.pos.y = BALL_R; B.vel.y *= -0.55; B.vel.x = rnd(-0.5, 0.5); B.vel.z = -rnd(0.4, 1.2); this.thump(); B.state = 'loose'; B.t = 0; }
    } else if (B.state === 'loose' || B.state === 'pass') {
      if (B.state === 'pass') { // tossed back by somebody on the sideline: a lob to Kip's hands
        B.vel.y -= G * dt; B.pos.addScaledVector(B.vel, dt);
        if (H && (B.t > B.T || Math.hypot(B.pos.x - H.x, B.pos.z - H.z) < 0.5)) { this.catchBall(); return; }
        if (!H && B.t > B.T + 1) { B.state = 'rest'; B.pos.copy(SPOT); }
        return;
      }
      B.vel.y -= G * dt; B.pos.addScaledVector(B.vel, dt); B.spin += dt * 5;
      if (B.pos.y < BALL_R) { B.pos.y = BALL_R; if (Math.abs(B.vel.y) > 1.2) this.thump(Math.min(1, Math.abs(B.vel.y) / 6)); B.vel.y *= -0.62; B.vel.x *= 0.8; B.vel.z *= 0.8; }
      // the backboard
      if (B.pos.z > BOARD_Z - BALL_R && B.pos.z < BOARD_Z + 0.2 && B.vel.z > 0 && Math.abs(B.pos.x - HOOP.x) < 0.9 && B.pos.y > 2.9 && B.pos.y < 3.95) { B.pos.z = BOARD_Z - BALL_R; B.vel.z *= -0.6; this.thump(0.5); }
      // rolls off: thrown back to him from the sideline
      const outX = Math.max(COURT.x0 - B.pos.x, B.pos.x - COURT.x1, 0), outZ = Math.max(COURT.z0 - B.pos.z, B.pos.z - COURT.z1 - 1.5, 0);
      // (after a make somebody under the rim throws it back out; a miss is Kip's to chase)
      const reb = H && H.mode && H.mode !== 'open' && B.t > 0.7 && Math.hypot(B.pos.x - H.x, B.pos.z - H.z) > 1.2; // contests: a rebounder feeds Kip
      if (H && (reb || outX + outZ > 1 || B.t > 6 || (B.made && B.t > 0.9 && Math.hypot(B.pos.x - H.x, B.pos.z - H.z) > 2.5))) this.tossBack();
      if (!H && (outX + outZ > 1 || B.t > 4)) { B.state = 'rest'; B.pos.copy(SPOT); }
      // Kip grabs it: within reach, low enough (a jump reaches higher)
      if (H && B.t > 0.15 && (H.st === 'free' || H.st === 'jump' || H.st === 'catch') && Math.hypot(B.pos.x - H.x, B.pos.z - H.z) < 0.85 && B.pos.y < 1.6 + H.y) this.catchBall();
    }
  }
  tossBack() {
    const B = this.ball, H = this.on; const T = 0.9;
    B.state = 'pass'; B.t = 0; B.T = T;
    B.pos.set(clamp(B.pos.x, COURT.x0 - 0.5, COURT.x1 + 0.5), 1.2, clamp(B.pos.z, COURT.z0 - 0.5, COURT.z1 + 0.5));
    B.vel.set((H.x - B.pos.x) / T, (1.0 - B.pos.y + 0.5 * G * T * T) / T, (H.z - B.pos.z) / T);
  }
  catchBall() { const B = this.ball, H = this.on; B.state = 'held'; B.t = 0; if (H.st === 'free') { H.st = 'catch'; H.t = 0; } this.thump(0.3); }
  // where the held ball is: in the palm, on its way down to the floor, or crossing between the hands in a move
  placeBall(dt) {
    const B = this.ball, H = this.on, m = this.bm; if (!m) return;
    if (B.state === 'held' && H) {
      const R = this.handPos(V3(), 'R'), L = this.handPos(V3(), 'L'), palm = (s) => (s === 'R' ? R : L).clone().add(V3(0, -0.11, 0));
      const one = (H.st === 'finish' && !H.fin.released && (!H.fin.dunk || !/^(twohand|squat|clutch|hangtwo|reverse)$/.test(H.fin.style))) || (H.st === 'float' && !H.fl?.released);
      if (one) B.pos.copy(palm(H.fin?.style === 'legs' && H.fin.u > 0.4 ? 'L' : 'R')).add(V3(0, 0.06, 0));
      else if (H.st === 'shoot' || H.st === 'hop' || H.st === 'hold' || (H.st === 'finish' && !H.fin.released) || H.st === 'fake' || H.st === 'catch' || H.st === 'pick' || H.st === 'result') { B.pos.copy(R).lerp(L, 0.5); B.pos.y += 0.02; }
      else if (H.st === 'move' && H.mv) {
        const mv = H.mv, u = mv.u, fx = Math.sin(mv.f0), fz = Math.cos(mv.f0);
        if (!mv.b0) mv.b0 = B.pos.clone(); // where the ball was as the move began (often mid bounce)
        const tgt = V3();
        if (mv.m.swap) { // across: from the finger pads down to a bounce point and up into the other hand's pads
          const v = clamp((u - 0.15) / 0.7, 0, 1), via = mv.m.via, off = via === 'behind' ? -0.36 : via === 'under' ? 0.02 : via === 'wide' ? 0.6 : 0.36;
          const mid = V3(H.x + fx * off, BALL_R, H.z + fz * off), a = this.padBall(mv.from), b = this.padBall(mv.to);
          tgt.copy(v < 0.5 ? a.lerp(mid, smooth(v * 2)) : mid.lerp(b, smooth((v - 0.5) * 2)));
          // behind the back it swings round behind the hips, not through them
          if (via === 'behind') { const bk = Math.sin(Math.PI * v) * 0.24; tgt.x -= fx * bk; tgt.z -= fz * bk; }
          if (!mv.thud && v >= 0.5) { mv.thud = true; this.thump(0.4); }
        } else if (mv.m.spin) { // pulled in to the hip, the hand on top, as he turns round it
          tgt.copy(this.padBall(mv.from)); const hp = V3(H.x, 0.62, H.z); tgt.lerp(hp, 0.25 * Math.sin(Math.PI * u));
        } else if (mv.id === 'hesi') { // the hesitation: he catches it high at the top of a bounce, holds a beat, then pushes it
          if (!mv.top) { this.dribble(dt, this.padBall(H.hand), true); if (this.dribU > 0.9 || this.dribU < 0.05) mv.top = true; tgt.copy(B.pos); }
          else { tgt.copy(this.padBall(H.hand)); this.dribU = 0; }
        } else { this.dribble(dt, this.padBall(H.hand), true); tgt.copy(B.pos); }
        // ease from where the ball was into the move's path over its first part
        const e = smooth(clamp(u / 0.18, 0, 1)); B.pos.copy(mv.b0).lerp(tgt, e);
      } else if (H.st === 'celeb') { B.pos.copy(palm('L')); B.pos.y += 0.05; }
      else this.dribble(dt, this.padBall(H.hand), false);
    }
    if (B.state === 'rack' && H?.game) { const r = RACKS[Math.min(4, H.game.rack)]; B.pos.set(r.x, 0.62 + BALL_R, r.z).add(this.rackOff(r)); }
    m.position.copy(B.pos);
    // squashes a touch where it hits the floor
    const sq = clamp((BALL_R * 1.25 - B.pos.y) / (BALL_R * 0.25), 0, 1) * (B.state === 'held' || B.state === 'through' || B.state === 'free' ? 1 : 0);
    m.scale.set(1 + 0.1 * sq, 1 - 0.16 * sq, 1 + 0.1 * sq); if (sq > 0) m.position.y -= 0.016 * sq;
    if (B.state !== 'rest') { m.rotation.x += dt * (B.state === 'held' ? 6 : 9); m.rotation.z += dt * 2; }
    this.shadow.position.set(B.pos.x, 0.02, B.pos.z); const s = clamp(1.4 - B.pos.y * 0.25, 0.4, 1.3); this.shadow.scale.set(s, s, s);
  }
  // the dribble: a little clock, hand to floor to hand; quicker on the run
  dribble(dt, palm, inMove) { // palm: where the ball meets the hand (padBall)
    const H = this.on, B = this.ball, sp = H.sp, T = sp > 4.5 ? 0.36 : sp > 1 ? 0.42 : 0.5;
    const u0 = this.dribU ?? 0; this.dribU = (u0 + dt / T) % 1;
    const u = this.dribU, fx = Math.sin(H.face), fz = Math.cos(H.face), lat = H.hand === 'R' ? -1 : 1;
    // stood with the ball and no stick, every few dribbles he crosses it over in place: that bounce lands
    // between his feet and comes up in the other hand
    const still = sp < 0.4 && !inMove && H.st === 'free';
    this.stillT = still ? (this.stillT || 0) + dt : 0;
    if (u < u0) this.xo = still && this.stillT > 1.6 && Math.random() < 0.45 ? 1 : 0; // a new bounce
    let fl = V3(palm.x + fx * (0.1 + sp * 0.12), BALL_R, palm.z + fz * (0.1 + sp * 0.12));
    if (!still) this.xo = 0;
    if (this.xo) {
      const other = H.hand === 'R' ? 'L' : 'R', o = this.padBall(other);
      fl = V3((palm.x + o.x) / 2 + fx * 0.28, BALL_R, (palm.z + o.z) / 2 + fz * 0.28);
      if (u >= 0.5 && this.xo === 1) { this.xo = 2; H.hand = other; this.stillT = 0; palm = o; } // then a few plain dribbles before the next // on the floor: it's the other hand's now
    }
    const h = Math.abs(Math.cos(Math.PI * u)); // 1 at the hand, 0 on the floor
    B.pos.copy(fl).lerp(palm, Math.pow(h, 0.75));
    if (!this._down && u > 0.45 && u < 0.6) { this._down = true; this.thump(0.35); } else if (u > 0.7) this._down = false;
    this.dr = 0.5 + 0.5 * Math.cos(2 * Math.PI * u); // GOT NEXT's dribble hand: pushing down as the ball leaves, up to meet it
  }

  // ---------- the card: which game, which ball ----------
  moxieOK() { return !!this.g.moxie?.group.visible; }
  pickOpen() {
    const H = this.on; H.st = 'pick'; H.t = 0; H.mode = null; H.game = null; this.ring.visible = false; this.rack.visible = false; this.ball.money = false;
    if (this.ball.state !== 'held') this.give();
    this.hud.classList.add('picking'); this._pk = null; this.pickRender();
  }
  pickRender() {
    const H = this.on, el = this.hud.querySelector('#hoopsPick'); if (!H) return;
    const key = `${H.pickI}|${H.ballKind}|${this.g.input.device}`; if (key === this._pk) return; this._pk = key;
    const S = this.s, best = { open: `${S.buckets} buckets all time`, world: S.worldT ? `best ${S.worldT.toFixed(1)} s` : S.world ? `best ${S.world}/7` : '', three: S.three ? `best ${S.three}` : '', dunk: S.dunk ? `best ${S.dunk}` : '' };
    el.querySelector('ol').innerHTML = MODES.map((m, i) => `<li data-i="${i}" class="${i === H.pickI ? 'cur' : ''}"><b>${m.n}</b><span>${m.d}</span><i>${best[m.id] || ''}</i></li>`).join('');
    el.querySelectorAll('li').forEach((li) => li.addEventListener('pointerdown', (e) => { e.preventDefault(); this.on.pickI = +li.dataset.i; this.choose(); }));
    el.querySelectorAll('.ballRow button').forEach((b) => { b.classList.toggle('cur', b.dataset.ball === H.ballKind); b.disabled = b.dataset.ball === 'moxie' && !this.moxieOK(); });
    el.querySelector('small').innerHTML = this.g.input.device === 'touch' ? 'Tap a game · tap a ball' : `${glyph('move')} game · ${glyph('move')} left/right: ball · ${glyph('jump')} play · ${glyph('grab')} leave`;
  }
  setBall(k) {
    const H = this.on; if (!H || (k === 'moxie' && !this.moxieOK())) return;
    H.ballKind = k; this.s.ball = k; this.pickRender();
    if (k === 'moxie') { this.g.audio.chirp?.(1.3); this.call('MOXIE IS THE BALL', '#35d6e8'); }
  }
  stepPick() {
    const H = this.on, inp = this.g.input, m = inp.move;
    const ud = m.y < -0.6 ? -1 : m.y > 0.6 ? 1 : 0, lr = m.x < -0.6 ? -1 : m.x > 0.6 ? 1 : 0;
    let dy = 0, dx = 0;
    if (ud !== (this._ud || 0)) dy = ud; this._ud = ud;
    if (lr !== (this._lr || 0)) dx = lr; this._lr = lr;
    if (inp.take('form1', 0.1)) dy = -1; if (inp.take('foot', 0.1)) dy = 1; if (inp.take('form3', 0.1)) dx = -1; if (inp.take('form2', 0.1)) dx = 1;
    if (dy) { H.pickI = (H.pickI + dy + MODES.length) % MODES.length; this.g.audio.tone(520, 560, 0.04, 'triangle', 0.08); this.pickRender(); }
    if (dx) this.setBall(dx < 0 ? 'court' : 'moxie');
    if (H.t > 0.25 && (inp.take('jump', 0.12) || inp.take('trick', 0.12))) this.choose();
  }
  choose() {
    const H = this.on, g = this.g; if (!H || H.st !== 'pick') return;
    const M = MODES[H.pickI]; H.mode = M.id; this.hud.classList.remove('picking');
    H.run = { buckets: 0, greens: 0, pts: 0 }; H.streak = 0;
    const put = (v) => { H.x = v.x; H.z = v.z; H.face = rimYawOf(H); };
    if (M.id === 'world') { H.game = { t: CLOCK, spot: 0 }; put(WORLD[0]); }
    else if (M.id === 'three') { H.game = { t: CLOCK, rack: 0, ball: 0, pts: 0 }; put(RACKS[0]); H.x += (38 - H.x) * 0.06; }
    else if (M.id === 'dunk') { H.game = { n: 0, total: 0, used: new Set(), cards: '' }; put(V3(38, 0, 27)); }
    else H.game = null;
    if (H.game) H.game.ball = H.game.ball ?? 0;
    this.ball.money = false; this.give(); H.st = 'catch'; H.t = 0;
    this.call(M.id === 'open' ? 'HOOP' : 'GO', '#f2c14e'); g.audio.tone(440, 660, 0.15, 'square', 0.08);
    if (M.id === 'open') g.hud.toast('Open Shoot: {look} flicks for moves, pull it down and hold to shoot, push it up to attack the rim. {grab} to leave.', 'good');
    else if (M.id === 'world') g.hud.toast('Around the World: make it from the ring to move on. Seven spots, 60 seconds.', 'good');
    else if (M.id === 'three') g.hud.toast(`3-Point Contest: shoot from the rack. Ball five is the money ball${H.ballKind === 'moxie' ? ' (Moxie)' : ''}: 2 points.`, 'good');
    else g.hud.toast('Dunk Contest: drive at the rim and push {look} up (flick it in the air to change the dunk). Five dunks, five judges.', 'good');
  }
  // ---------- the contests ----------
  atSpot() {
    const H = this.on, G0 = H.game; if (!G0) return false;
    const v = H.mode === 'world' ? WORLD[G0.spot] : H.mode === 'three' ? RACKS[G0.rack] : null;
    return !!v && Math.hypot(H.x - v.x, H.z - v.z) < (H.mode === 'three' ? 1.3 : 1.1);
  }
  rackOff(r) { const a = Math.atan2(r.x - HOOP.x, r.z - HOOP.z), ox = Math.cos(a), oz = -Math.sin(a); return V3(ox * 0.9, 0, oz * 0.9).add(V3(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5)); }
  stepGame(dt) {
    const H = this.on, G0 = H.game, B = this.ball; if (!G0) return;
    if (G0.callAt !== undefined && (G0.callAt -= dt) <= 0) { this.call(...G0.callTxt); G0.callAt = undefined; }
    if (G0.endAt !== undefined && (G0.endAt -= dt) <= 0) { this.endGame(); return; }
    if (G0.t !== undefined) {
      const was = Math.ceil(G0.t); G0.t -= dt; const now = Math.ceil(G0.t);
      if (now !== was && now <= 5 && now > 0) this.g.audio.tone(880, 880, 0.06, 'square', 0.06);
      if (G0.t <= 0 && B.state !== 'shot' && B.state !== 'through' && B.state !== 'glass' && H.st !== 'finish' && H.st !== 'float' && !(H.st === 'shoot' && !H.shot?.released)) { this.endGame(); return; }
    }
    // the rack: walk up to it for the next ball
    if (H.mode === 'three' && B.state === 'rack' && G0.rack < 5) {
      const r = RACKS[G0.rack]; if (Math.hypot(H.x - r.x, H.z - r.z) < 1.4 && (H.st === 'free' || H.st === 'catch')) this.rackBall();
    }
  }
  rackBall() { const H = this.on, G0 = H.game; this.ball.money = G0.ball === 4; this.catchBall(); this.give(); if (H.st === 'free') { H.st = 'catch'; H.t = 0; } }
  // a jumper or layup came down: in or out
  resolved(make) {
    const H = this.on, G0 = H?.game, B = this.ball; if (!G0) return;
    if (H.mode === 'world') {
      if (make && B.atSpot) { G0.spot++; if (G0.spot >= 7) { this.endGame(); return; } this.call(`SPOT ${G0.spot + 1}`, '#f2c14e'); }
      else if (make && !B.atSpot) this.call('FROM THE RING', '#fff');
    } else if (H.mode === 'three') {
      if (B.atSpot) {
        const money = G0.ball === 4; if (make) { G0.pts += money ? 2 : 1; if (money) this.call('MONEY BALL +2', '#ff5fb0'); }
        G0.ball++; if (G0.ball >= 5) { G0.ball = 0; G0.rack++; if (G0.rack < 5) this.call('NEXT RACK', '#f2c14e'); }
      }
      // the shot ball rolls away (a spare from the bag); the next one is on the rack
      this.spend(); B.state = 'rack'; B.money = false; B.vel.set(0, 0, 0);
      if (G0.rack >= 5) { this.endGame(); return; }
      const r = RACKS[G0.rack]; if (Math.hypot(H.x - r.x, H.z - r.z) < 1.4) this.rackBall();
    } else if (H.mode === 'dunk' && B.kind !== 'dunk') this.call('DUNKS ONLY', '#8d8d99');
  }
  // five judges, a card each: something new, speed, a long takeoff and the package itself
  judge(f) {
    const H = this.on, G0 = H?.game; if (!G0 || H.mode !== 'dunk') return;
    const key = f.style + (f.oop ? '+oop' : ''), fresh = !G0.used.has(key); G0.used.add(key);
    const base = 7 + (fresh ? 0.9 : -1.6) + (DUNK_STYLE[f.style] || 0) + (f.sp > 5.6 ? 0.6 : f.sp > 4 ? 0.3 : 0) + (f.dR > 2.6 ? 0.5 : 0) + (f.oop ? 0.8 : 0) + (f.mod ? 0.4 : 0) + Math.min(0.4, f.hang);
    const cards = []; for (let i = 0; i < 5; i++) cards.push(clamp(Math.round(base + rnd(-0.6, 0.6)), 5, 10));
    const sum = cards.reduce((a, b) => a + b, 0); G0.total += sum; G0.n++; G0.cards = cards.join(' ');
    G0.callAt = 0.7; G0.callTxt = [sum >= 50 ? 'FIFTY!' : `${sum}`, sum >= 45 ? '#33ff88' : '#fff']; // game time, so pause and replay hold it
    if (G0.n >= 5) G0.endAt = 1.6;
  }
  endGame(quit) {
    const H = this.on, G0 = H.game, g = this.g, S = this.s; if (!G0) { this.pickOpen(); return; }
    let msg = '';
    if (H.mode === 'world') { const n = G0.spot, tt = CLOCK - Math.max(0, G0.t); msg = n >= 7 ? `Around the World in ${tt.toFixed(1)} s` : `${n}/7 spots`; if (!quit) { if (n >= 7 && (!S.worldT || tt < S.worldT)) S.worldT = tt; S.world = Math.max(S.world, n); } }
    else if (H.mode === 'three') { msg = `${G0.pts} points`; if (!quit) S.three = Math.max(S.three, G0.pts); }
    else if (H.mode === 'dunk') { msg = `${G0.total} from the judges`; if (!quit) S.dunk = Math.max(S.dunk, G0.total); }
    H.game = null; this.ring.visible = false; this.rack.visible = false; this._res = msg.toUpperCase();
    if (quit) { this.pickOpen(); return; }
    const good = (H.mode === 'world' && G0.spot >= 7) || (H.mode === 'three' && G0.pts >= 18) || (H.mode === 'dunk' && G0.total >= 220);
    this.call(good ? 'CHAMP' : 'TIME', good ? '#33ff88' : '#f2c14e'); g.hud.toast(`${MODES.find((m) => m.id === H.mode).n}: ${msg}.`, 'good');
    if (good) g.celebrate?.();
    H.st = 'result'; H.t = 0; H.cel = { style: good ? pick(CELEBS) : 'shrug' }; if (this.ball.state !== 'held') this.give(); this.ball.money = false;
    g.save?.();
  }
  markers(dt) {
    const H = this.on, G0 = H?.game, r = this.ring, k = this.rack;
    const v = G0 && H.mode === 'world' ? WORLD[G0.spot] : G0 && H.mode === 'three' && G0.rack < 5 ? RACKS[G0.rack] : null;
    r.visible = !!v; k.visible = !!(G0 && H.mode === 'three' && G0.rack < 5);
    if (v) { r.position.x = v.x; r.position.z = v.z; const p = 1 + 0.08 * Math.sin(performance.now() / 160); r.scale.set(p, p, p); r.material.color.set(this.atSpot() ? 0x33ff88 : 0xf2c14e); }
    if (k.visible) {
      const rv = RACKS[G0.rack], o = this.rackOff(rv); k.position.set(rv.x + o.x, 0, rv.z + o.z); k.rotation.y = Math.atan2(rv.x - HOOP.x, rv.z - HOOP.z) + Math.PI / 2;
      const held = this.ball.state === 'held' || this.ball.state === 'shot' ? 1 : 0;
      this.rackBalls.forEach((b, i) => { b.visible = i >= G0.ball + held && !(i === 4 && H.ballKind === 'moxie'); });
    }
  }
  // a used ball from the 3-point racks: rolls off on its own and goes away
  spend() {
    const B = this.ball; if (this.moxOn) return; // Moxie hops back on her own
    let s = this.spent.find((x) => !x.m.visible); if (!s) { if (this.spent.length >= 4) s = this.spent[0]; else { s = { m: ballMesh(), p: V3(), v: V3(), t: 0 }; this.g.scene.add(s.m); this.spent.push(s); } }
    s.p.copy(B.pos); s.v.copy(B.state === 'through' ? V3(rnd(-0.4, 0.4), -3, rnd(-1, -0.3)) : B.vel); s.t = 0; s.m.visible = true; s.m.position.copy(s.p);
  }
  stepSpent(dt) {
    for (const s of this.spent) {
      if (!s.m.visible) continue; s.t += dt;
      s.v.y -= G * dt; s.p.addScaledVector(s.v, dt);
      if (s.p.y < BALL_R) { s.p.y = BALL_R; s.v.y *= -0.55; s.v.x *= 0.85; s.v.z *= 0.85; }
      s.m.position.copy(s.p); s.m.rotation.x += dt * 8;
      if (s.t > 2.4) s.m.visible = false;
    }
  }
  // ---------- Moxie as the ball: shrunk to ball size, her face on it, hopping into Kip's hands ----------
  moxSync(dt) {
    const g = this.g, m = g.moxie, H = this.on, B = this.ball; if (!m) return;
    const want = !!(H && H.ballKind === 'moxie' && B.state !== 'rest' && B.state !== 'rack' && (H.mode !== 'three' || B.money || H.st === 'pick' || H.st === 'result'));
    if (want) {
      if (!this.moxOn) { this.moxOn = true; this.moxFrom = m.pos.clone(); this.moxU = 0; this.moxForm = m.form; m.setForm('ball', true); m.state = 'hooped'; m.vel.set(0, 0, 0); m.setMood('wow', 0.8); g.audio.chirp?.(1.4); }
      this.moxU = Math.min(1, this.moxU + dt / 0.35); const u = smooth(this.moxU);
      m.pos.copy(this.moxFrom).lerp(B.pos, u); m.pos.y += Math.sin(Math.PI * u) * 1.1; // a hop into his hands
      m.group.position.copy(m.pos); m.group.scale.setScalar(lerp(1, MOX_S, u)); m.spin.quaternion.copy(this.bm.quaternion);
      this.bm.visible = this.moxU < 0.6;
      // she likes this: a chirp on the hard bounces
      if (B.state === 'loose' && B.pos.y <= BALL_R + 0.01 && Math.abs(B.vel.y) > 2 && Math.random() < 0.3) g.audio.chirp?.(1.6);
    } else if (this.moxOn) {
      this.moxOn = false; this.bm.visible = true; m.group.scale.setScalar(1); m.spin.quaternion.identity();
      m.state = 'follow'; m.pos.y = Math.max(m.pos.y, (this.groundY ?? 0) + 0.45); m.vel.set(B.vel.x * 0.4, Math.max(2, B.vel.y * 0.3), B.vel.z * 0.4);
      if (this.moxForm && this.moxForm !== m.form) m.setForm(this.moxForm, true);
    }
  }
  moxMood(mood, t) { if (this.moxOn) this.g.moxie.setMood(mood, t); }

  // ---------- scoring and the HUD ----------
  score(green, pts, rolled, kind) {
    const H = this.on, g = this.g; if (!H) return;
    H.run.buckets++; H.run.pts += pts; H.streak++; this.s.buckets++;
    if (green) { H.run.greens++; this.s.greens++; }
    if (kind === 'dunk') this.s.dunks++;
    this.s.best = Math.max(this.s.best, H.streak);
    const call = kind === 'dunk' ? pick(['POSTER', 'FILTHY', 'SLAM', 'OFF THE BACKBOARD... JUST KIDDING']) : green ? pick(CALL_GREEN) : pick(CALL_MAKE);
    this.call(`${call} +${pts}`, green ? '#33ff88' : kind === 'dunk' ? '#ff8a1f' : '#fff');
    if (H.streak === 3) g.hud.toast('HEATING UP: three straight.', 'good');
    if (H.streak === 5) { g.hud.toast("KIP'S ON FIRE: five straight!", 'good'); g.celebrate?.(); }
  }
  call(txt, col) { const el = this.hud?.querySelector('#hoopsCall'); if (!el) return; el.textContent = txt; el.style.color = col || '#fff'; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  meterShow(v, green) { this._meterHold = { v, green, t: 0.7 }; }
  hudText() {
    const H = this.on; if (!H) return; const hud = this.hud; hud.classList.add('on');
    const G0 = H.game, clk = G0 ? `0:${String(Math.max(0, Math.ceil(G0.t))).padStart(2, '0')}` : '';
    const s = H.st === 'pick' ? 'PICK A GAME' : H.st === 'result' ? this._res || '' : H.mode === 'world' ? `SPOT ${Math.min(7, G0.spot + 1)}/7 · ${clk}` : H.mode === 'three' ? `RACK ${Math.min(5, G0.rack + 1)} · BALL ${Math.min(5, G0.ball + 1)} · ${G0.pts} PTS · ${clk}`
      : H.mode === 'dunk' ? `DUNK ${Math.min(5, G0.n + 1)}/5 · ${G0.total} PTS${G0.cards ? ` · ${G0.cards}` : ''}`
      : `${H.run.pts} PTS · ${H.run.buckets} BUCKETS · ${H.run.greens} GREEN${H.streak >= 2 ? ` · ${H.streak} STRAIGHT` : ''}`;
    if (s !== this._s) { hud.querySelector('#hoopsS').textContent = s; this._s = s; }
    const has = this.ball.state === 'held';
    const out = `${glyph('grab')} ${H.mode && H.mode !== 'open' ? 'quit' : 'leave'}`, f = H.fin;
    const how = H.st === 'pick' ? `${glyph('move')} choose · ${glyph('jump')} play · ${glyph('grab')} leave` : H.st === 'result' ? ''
      : H.st === 'finish' && f?.dunk && f.u < 0.72 ? `flick ${glyph('look')} to change the dunk · hold it to hang on the rim`
      : this.ball.state === 'glass' ? `↑ ${glyph('look')} or ${glyph('trick')}: go get it!`
      : H.mode === 'three' && this.ball.state === 'rack' ? 'Get to the rack'
      : has ? `${glyph('look')} ← → move · ↙ ↘ step-back · ↖ ↗ spin · ↓ hold: shoot · ↑ attack the rim<br>${glyph('trick')} shoot · ${glyph('jump')} move · ${glyph('manual')} off the glass · ${glyph('sprint')} sprint · ${glyph('grind')} celebrate · ${out}`
      : `${glyph('jump')} jump · go get it · ${out}`;
    if (how !== this._how) { hud.querySelector('#hoopsHow').innerHTML = how; this._how = how; }
    // the meter: fills while the shot is held; green band where the release is perfect
    const sh = H.st === 'shoot' && H.shot && !H.shot.released ? H.t / H.shot.rel : null, mh = this._meterHold;
    if (mh) mh.t -= 1 / 60;
    const v = sh ?? (mh && mh.t > 0 ? mh.v : null), mEl = hud.querySelector('#hoopsMeter');
    mEl.classList.toggle('on', v !== null); mEl.classList.toggle('green', !!(mh && mh.t > 0 && mh.green && sh === null));
    if (v !== null) this.meterFill.style.height = `${clamp(v / 1.6, 0, 1) * 100}%`;
  }
  thump(v = 1) { this.g.audio.tone(120, 70, 0.07, 'sine', 0.25 * v); }
  clank(v = 1) { const a = this.g.audio; a.tone(520, 470, 0.16, 'triangle', 0.1 * v); a.tone(790, 760, 0.12, 'triangle', 0.05 * v); }
}
function rimYawOf(H) { return Math.atan2(HOOP.x - H.x, HOOP.z - H.z); }
function approachV(v, t, s) { return v < t ? Math.min(v + s, t) : Math.max(v - s, t); }
