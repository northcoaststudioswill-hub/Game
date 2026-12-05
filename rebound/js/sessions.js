// SKATE SESSIONS: four rival skaters, one per district, each with a different kind of timed run.
//   Dot (skatepark)     · Letter Hunt: grab the five floating S-C-R-A-P letters before time runs out.
//   Vex (shop rooftops) · Gap Run: land three different named gaps (js/gaps.js) anywhere in the city.
//   Penny (Galleria)    · One-Combo Clinic: bank a single big combo before time runs out.
//   Gully (the docks)   · Gate Run: ride through seven hoops along the container line, in order.
// They share the Canal Session's HUD timer. Only one timed run is live at a time.
import * as THREE from 'three';
import { bakeGroup } from './builder.js';
import { toon, outline } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function ol(mesh, w = 0.03) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

// ---------------------------------------------------------------- models
function dotModel() { // possum skater: big helmet, striped tail, tiny board under one foot
  const g = new THREE.Group();
  const fur = toon(0xb8b0c8), pale = toon(0xf3ece4), helm = toon(0x3ad1a0), dark = toon(0x1a1220), pink = toon(0xf28aa8), deck = toon(0xff8a2f);
  const body = ol(M(new THREE.SphereGeometry(0.5, 16, 12), fur, 0, 0.95, 0)); body.scale.set(1, 1.2, 0.95); g.add(body);
  const belly = M(new THREE.SphereGeometry(0.38, 14, 10), pale, 0, 0.9, 0.2); belly.scale.set(1, 1.2, 0.7); g.add(belly);
  const head = ol(M(new THREE.SphereGeometry(0.42, 16, 12), pale, 0, 1.75, 0.08)); g.add(head);
  const snout = M(new THREE.ConeGeometry(0.16, 0.42, 10), pale, 0, 1.68, 0.5); snout.rotation.x = Math.PI / 2; g.add(snout);
  g.add(M(new THREE.SphereGeometry(0.07, 8, 6), pink, 0, 1.68, 0.72));
  const hel = ol(M(new THREE.SphereGeometry(0.47, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), helm, 0, 1.82, 0.04), 0.02); g.add(hel);
  for (const sx of [-1, 1]) {
    g.add(M(new THREE.SphereGeometry(0.07, 8, 6), dark, 0.16 * sx, 1.8, 0.4));
    const ear = ol(M(new THREE.SphereGeometry(0.14, 10, 8), pink, 0.38 * sx, 2.12, -0.02), 0.02); ear.scale.set(1, 1, 0.4); g.add(ear);
    const arm = ol(M(new THREE.CapsuleGeometry(0.1, 0.45, 4, 8), fur, 0.55 * sx, 1.05, 0.05), 0.02); arm.rotation.z = 0.35 * sx; g.add(arm);
    g.add(M(new THREE.CapsuleGeometry(0.11, 0.3, 4, 8), fur, 0.2 * sx, 0.3, 0));
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.6, -0.45); g.add(tail);
  for (let i = 0; i < 5; i++) tail.add(M(new THREE.SphereGeometry(0.12 - i * 0.012, 8, 6), i % 2 ? pink : pale, 0, i * 0.14, -i * 0.12));
  const board = ol(M(new THREE.BoxGeometry(0.34, 0.06, 1.1), deck, 0.6, 0.05, 0.3), 0.02); board.rotation.z = 0.25; g.add(board);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [tail, head, hel]);
  return { g, tail, head };
}
function vexModel() { // crow in a long scarf, perched on a crate with a stopwatch
  const g = new THREE.Group();
  const ink = toon(0x2a2540), sheen = toon(0x4a4aa8), beakM = toon(0xffd23f), scarf = toon(0xe0404a), crate = toon(0x8a5a3a), white = toon(0xfff3e0);
  g.add(ol(M(new THREE.BoxGeometry(1.0, 0.7, 1.0), crate, 0, 0.35, 0), 0.02));
  const body = ol(M(new THREE.SphereGeometry(0.5, 16, 12), ink, 0, 1.25, 0)); body.scale.set(0.9, 1.1, 1.2); g.add(body);
  const head = ol(M(new THREE.SphereGeometry(0.32, 14, 10), ink, 0, 1.95, 0.25)); g.add(head);
  const beak = M(new THREE.ConeGeometry(0.1, 0.42, 8), beakM, 0, 1.9, 0.68); beak.rotation.x = Math.PI / 2; g.add(beak);
  for (const sx of [-1, 1]) {
    g.add(M(new THREE.SphereGeometry(0.075, 8, 6), white, 0.15 * sx, 2.02, 0.5));
    const w = ol(M(new THREE.SphereGeometry(0.3, 12, 8), sheen, 0.45 * sx, 1.3, -0.05), 0.02); w.scale.set(0.35, 1, 1.3); g.add(w);
  }
  const sc = M(new THREE.TorusGeometry(0.32, 0.09, 8, 18), scarf, 0, 1.62, 0.12); sc.rotation.x = Math.PI / 2; g.add(sc);
  const tail = M(new THREE.BoxGeometry(0.16, 0.06, 0.8), scarf, 0.2, 1.4, -0.6); tail.rotation.x = -0.4; g.add(tail);
  const watch = M(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), toon(0xd9d9e8), 0.55, 1.55, 0.35); watch.rotation.x = Math.PI / 2; g.add(watch);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [head, tail, watch]);
  return { g, head: head, tail };
}
function pennyModel() { // retired mall security bot on one wheel, with a whistle and a flashing light
  const g = new THREE.Group();
  const shell = toon(0x4a7df2), trim = toon(0xfff3e0), dark = toon(0x1a1220), gold = toon(0xffd23f);
  const wheel = ol(M(new THREE.TorusGeometry(0.32, 0.12, 10, 20), dark, 0, 0.42, 0), 0.02); wheel.rotation.y = Math.PI / 2; g.add(wheel);
  const body = ol(M(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 18), shell, 0, 1.25, 0)); g.add(body);
  g.add(M(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 18), trim, 0, 1.25, 0));
  const head = ol(M(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, 1.8, 0)); g.add(head);
  const visor = M(new THREE.BoxGeometry(0.55, 0.16, 0.1), dark, 0, 1.95, 0.36); g.add(visor);
  for (const sx of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.05, 8, 6), toon(0x3ff2d6, { emissive: 0x1a8a7a }), 0.13 * sx, 1.95, 0.42));
  const lamp = M(new THREE.SphereGeometry(0.13, 10, 8), toon(0xff4fa3, { emissive: 0xaa1050 }), 0, 2.27, 0); g.add(lamp);
  g.add(M(new THREE.SphereGeometry(0.08, 8, 6), gold, 0.3, 1.55, 0.4)); // badge
  for (const sx of [-1, 1]) { const a = ol(M(new THREE.CapsuleGeometry(0.09, 0.5, 4, 8), trim, 0.58 * sx, 1.2, 0.05), 0.02); a.rotation.z = 0.25 * sx; g.add(a); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [head, lamp, wheel]);
  return { g, head, lamp, wheel };
}

function gullyModel() { // seagull dock foreman: hi-vis vest, hard hat, clipboard
  const g = new THREE.Group();
  const white = toon(0xf4f4f0), grey = toon(0x8a90a0), vest = toon(0xff8a1a), stripe = toon(0xe8ff6a), hat = toon(0xf2c230), beakM = toon(0xffb020), dark = toon(0x1a1220);
  const body = ol(M(new THREE.SphereGeometry(0.5, 16, 12), white, 0, 1.0, 0)); body.scale.set(0.95, 1.2, 1.05); g.add(body);
  const v = M(new THREE.CylinderGeometry(0.49, 0.53, 0.7, 16, 1, true), vest, 0, 0.98, 0); g.add(v);
  g.add(M(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16, 1, true), stripe, 0, 1.05, 0));
  const head = ol(M(new THREE.SphereGeometry(0.33, 14, 10), white, 0, 1.78, 0.12)); g.add(head);
  const beak = M(new THREE.ConeGeometry(0.09, 0.46, 8), beakM, 0, 1.72, 0.58); beak.rotation.x = Math.PI / 2; g.add(beak);
  g.add(M(new THREE.SphereGeometry(0.04, 6, 6), toon(0xd04020), 0, 1.66, 0.7));
  for (const sx of [-1, 1]) {
    g.add(M(new THREE.SphereGeometry(0.06, 8, 6), dark, 0.16 * sx, 1.86, 0.36));
    const w = ol(M(new THREE.SphereGeometry(0.32, 12, 8), grey, 0.5 * sx, 1.05, -0.05), 0.02); w.scale.set(0.3, 1, 1.25); g.add(w);
    g.add(M(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 6), beakM, 0.16 * sx, 0.22, 0));
  }
  const helm = ol(M(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.95, 0.1), 0.02); g.add(helm);
  g.add(M(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16), hat, 0, 1.95, 0.14));
  const clip = M(new THREE.BoxGeometry(0.34, 0.44, 0.04), toon(0x8a5a3a), 0.42, 1.1, 0.42); clip.rotation.y = -0.5; g.add(clip);
  g.add(M(new THREE.BoxGeometry(0.28, 0.32, 0.02), white, 0.43, 1.08, 0.45));
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [head, helm]);
  return { g, head, helm };
}

function brambleModel() { // mountain goat vert skater: curled horns, knee pads, a board tucked under one arm
  const g = new THREE.Group();
  const fur = toon(0xe8dcc8), dark = toon(0x1a1220), horn = toon(0x8a6a4a), pad = toon(0x2f6fb8), deck = toon(0x3ad1a0), hoof = toon(0x4a3a30), pink = toon(0xf28aa8);
  const body = ol(M(new THREE.SphereGeometry(0.5, 16, 12), fur, 0, 1.0, 0)); body.scale.set(0.95, 1.15, 1); g.add(body);
  const head = new THREE.Group(); head.position.set(0, 1.78, 0.1); g.add(head);
  const skull = ol(M(new THREE.SphereGeometry(0.32, 14, 10), fur, 0, 0, 0)); skull.scale.set(0.9, 1, 1.15); head.add(skull);
  const muzzle = ol(M(new THREE.SphereGeometry(0.2, 12, 8), fur, 0, -0.12, 0.3), 0.02); muzzle.scale.set(0.9, 0.8, 1); head.add(muzzle);
  head.add(M(new THREE.SphereGeometry(0.05, 6, 6), pink, 0, -0.06, 0.5));
  const beard = M(new THREE.ConeGeometry(0.09, 0.3, 8), toon(0xc8bca8), 0, -0.38, 0.28); beard.rotation.x = Math.PI; head.add(beard);
  for (const sx of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.055, 8, 6), dark, 0.15 * sx, 0.08, 0.27));
    const h = ol(M(new THREE.TorusGeometry(0.17, 0.06, 8, 14, Math.PI * 1.3), horn, 0.2 * sx, 0.27, -0.1), 0.015); h.rotation.set(0, Math.PI / 2, 0.4 * sx); head.add(h);
    const ear = ol(M(new THREE.SphereGeometry(0.12, 8, 6), fur, 0.36 * sx, 0.06, -0.05), 0.015); ear.scale.set(1, 0.45, 0.6); head.add(ear);
    const arm = ol(M(new THREE.CapsuleGeometry(0.1, 0.45, 4, 8), fur, 0.55 * sx, 1.05, 0.05), 0.02); arm.rotation.z = 0.3 * sx; g.add(arm);
    g.add(M(new THREE.CapsuleGeometry(0.11, 0.32, 4, 8), fur, 0.2 * sx, 0.32, 0));
    g.add(M(new THREE.SphereGeometry(0.14, 10, 8), pad, 0.2 * sx, 0.45, 0.08)); // knee pads
    g.add(M(new THREE.CylinderGeometry(0.11, 0.12, 0.1, 8), hoof, 0.2 * sx, 0.05, 0.02));
  }
  const board = ol(M(new THREE.BoxGeometry(0.34, 0.06, 1.2), deck, -0.66, 1.0, 0.1), 0.02); board.rotation.set(1.35, 0, 0.15); g.add(board);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [head]);
  return { g, head };
}

// a gate hoop: an orange ring with hazard-striped posts, facing east along the container line
function gateModel() {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.1, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff8a1a, transparent: true, opacity: 1 }));
  ring.rotation.y = Math.PI / 2; grp.add(ring);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  glow.rotation.y = Math.PI / 2; grp.add(glow);
  return { grp, ring, glow };
}

function letterSprite(ch) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#ffd23f'; x.strokeStyle = '#1a1220'; x.lineWidth = 10;
  x.beginPath(); x.arc(64, 64, 54, 0, Math.PI * 2); x.fill(); x.stroke();
  x.font = '900 82px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a1220';
  x.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.setScalar(1.3); return s;
}

// ---------------------------------------------------------------- the sessions
// at: where the rival stands (y is found on the ground at build time); r: talk radius.
export const SESSIONS = [
  {
    id: 'dot', who: 'Dot', name: 'Letter Hunt', area: 'skatepark', at: [33.5, 7.5], probe: 4, face: -Math.PI / 2, r: 3, time: 75,
    letters: [ // S-C-R-A-P: flat bar, funbox rail air, east quarter-pipe air, west deck, kinked bar top
      ['S', 33.5, 2.4, 12], ['C', 33.5, 3.3, 0], ['R', 43.6, 4.6, 5], ['A', 21.7, 4.2, -5], ['P', 38.6, 2.9, -12],
    ],
    reward: { bolts: 80, piece: 'wall', pieceName: 'Wallride Wall' },
  },
  {
    id: 'vex', who: 'Vex', name: 'Gap Run', area: 'shop rooftops', at: [-12, -39], probe: 14, face: Math.PI, r: 3, time: 120, gaps: 3,
    reward: { bolts: 100, piece: 'spring', pieceName: 'Spring Pad' },
  },
  {
    id: 'penny', who: 'Penny', name: 'One-Combo Clinic', area: 'Galleria', at: [-66, 10], probe: 3, face: Math.PI / 2, r: 3, time: 60, goal: 6000,
    reward: { bolts: 120, piece: 'quarter', pieceName: 'Quarter Pipe' },
  },
  {
    id: 'gully', who: 'Gully', name: 'Gate Run', area: 'the docks', at: [-56, 108.6], probe: 2, face: Math.PI / 2, r: 3, time: 20,
    // hoop centres along the container line, west to east (each must be passed heading east)
    gates: [[-49, 3.4], [-35, 4.1], [-16, 6.7], [-8.5, 6.6], [8.5, 6.6], [26, 5.4], [49, 3.4]], gateZ: 114,
    reward: { bolts: 110, piece: 'container', pieceName: 'Container Kicker' },
  },
  {
    id: 'bramble', who: 'Bramble', name: 'Lip Service', area: 'The Big Half', at: [108.6, -2.5], probe: 2, face: Math.PI, r: 3, time: 50, lips: 4,
    reward: { bolts: 120, piece: 'spine', pieceName: 'Spine Ramp' },
  },
];
export const LIP_NAMES = ['Axle Stall', 'Rock to Fakie', 'Blunt Stall', 'Disaster', 'Handplant'];

const TALK = {
  bramble: {
    hi: [
      ['Bramble', 'Maaa-hey. Up here the air is thin and the copings are thick. Welcome to The Big Half.'],
      ['Bramble', 'Goats stand on edges. It\'s what we do. So: Lip Service. Stall on the coping, four DIFFERENT ways.'],
      ['Bramble', 'Ride up a wall and hit LT right at the top. The stick picks the stall, A drops you back in. {t} seconds. Go.'],
    ],
    again: [['Bramble', 'Four different lip tricks, {t} seconds. Best so far: {best}. Maaa-ready?']],
    win: (s) => [['Bramble', `${s.list.join(', ')}! ${s.left.toFixed(1)} seconds left. You've got hooves where your feet should be. Highest compliment.`]],
    first: [['Bramble', 'Here: a SPINE RAMP for your lot. Two walls back to back. Air over the middle and land on the other side.']],
    lose: (s) => [['Bramble', `${s.got} of 4. Try a different stick direction each time: centred, forward, back, left, right. Five to pick from.`]],
  },
  dot: {
    hi: [
      ['Dot', 'Oh hey! New kid! Is that ball... riding YOU? Or are you riding IT? Don\'t answer. Mystery is cool.'],
      ['Dot', 'I hid the letters S-C-R-A-P all over my park. On the bars, over the ramps, up on the decks.'],
      ['Dot', '{t} seconds to grab all five. Ollie into them, air into them, grind into them. You in?'],
    ],
    again: [['Dot', 'Letters are back where they live. {t} seconds. Best time so far: {best}. Go go go!']],
    win: (s) => [['Dot', `S-C-R-A-P! ${s.left.toFixed(1)} seconds to spare! You spelled it, you earned it.`]],
    first: [['Dot', 'Take my spare WALLRIDE WALL for that junk lot down south-west. Ride it sideways, it\'s rude not to.']],
    lose: (s) => [['Dot', `${s.got} of 5. The letters are still giggling at you. Try lining up the bar, then the funbox, then the ramp.`]],
  },
  vex: {
    hi: [
      ['Vex', 'Caw. A ground-walker with a rolling egg. Curious.'],
      ['Vex', 'I collect gaps. The spaces between things. The rooftops, the canal, the park... every gap has a name.'],
      ['Vex', 'Land THREE different named gaps in {t} seconds. Any in the city. The alleys up here are a good start. Caw.'],
    ],
    again: [['Vex', 'Three gaps. {t} seconds. The sky is watching.']],
    win: (s) => [['Vex', `${s.list.join(', ')}. A fine collection. Caw caw.`]],
    first: [['Vex', 'A SPRING PAD, for your lot. Found it in a nest. Do not ask whose nest.']],
    lose: (s) => [['Vex', `${s.got} of 3. The gaps remain... ungapped. Your Pause menu lists the ones you know, ground-walker.`]],
  },
  penny: {
    hi: [
      ['Penny', 'BEEP. HALT. Skateboarding in the Galleria is STRICTLY... oh, who am I kidding. The mall closed nine years ago.'],
      ['Penny', 'I\'m retired. Now I run the One-Combo Clinic. ONE combo. No banking little ones. Keep it alive.'],
      ['Penny', 'Bank a single {goal}-point combo inside {t} seconds. Manuals link it, railings and escalators feed it. Whistle\'s ready.'],
    ],
    again: [['Penny', 'One combo, {goal} points, {t} seconds. *tweeeet*']],
    win: (s) => [['Penny', `*TWEEEET!* ${s.best.toLocaleString()} points in one go! Citation: EXCELLENT SKATING.`]],
    first: [['Penny', 'Confiscated property, unclaimed for nine years: a QUARTER PIPE. It\'s yours. Please sign nothing.']],
    lose: (s) => [['Penny', `Your biggest was ${s.best.toLocaleString()}. Need ${s.goal.toLocaleString()}. Tip: land in a manual to link the next line.`]],
  },
  gully: {
    hi: [
      ['Gully', 'MINE? No. Not mine. Sorry. Habit. Gully, yard foreman. You\'re standing in my loading zone.'],
      ['Gully', 'Shift\'s over, so the crew races the container line. Seven gates, west to east, in order. Up the ramp, over both gaps, down the far side.'],
      ['Gully', '{t} seconds. Miss a gate and you go back for it. Clock starts when I squawk.'],
    ],
    again: [['Gully', 'Seven gates, {t} seconds. Best so far: {best}. SQUAWK!']],
    win: (s) => [['Gully', `All seven with ${s.left.toFixed(1)} seconds on the clock! Fastest thing in this yard that isn't stealing chips.`]],
    first: [['Gully', 'Here: a CONTAINER KICKER for your lot. Fell off a ship. Fell off it very carefully, on purpose.']],
    lose: (s) => [['Gully', `${s.got} of 7 gates. Push hard up the tilted box: you need speed to clear the gaps. Again?`]],
  },
};

export class Sessions {
  constructor(game) {
    this.g = game;
    this.s = {}; for (const q of SESSIONS) this.s[q.id] = { done: false, best: null };
    this.active = null; this.rivals = {}; this.list = SESSIONS;
  }
  load(s) { if (s) for (const k in s) if (this.s[k]) Object.assign(this.s[k], s[k]); }
  serialize() { return this.s; }
  nextRival() { return SESSIONS.find((q) => !this.s[q.id].done) || null; }
  get cleared() { return SESSIONS.filter((q) => this.s[q.id].done).length; }

  build() {
    const g = this.g, S = g.scene, W = g.world, E = g.entities;
    const models = { dot: dotModel, vex: vexModel, penny: pennyModel, gully: gullyModel, bramble: brambleModel };
    for (const q of SESSIONS) {
      const y = W.ground(q.at[0], q.at[1], q.probe, { normal: new THREE.Vector3() }).y;
      const m = models[q.id]();
      m.g.position.set(q.at[0], y, q.at[1]); m.g.rotation.y = q.face; S.add(m.g);
      const npc = { id: q.id, name: q.who, g: m.g, p: V3(q.at[0], y, q.at[1]), r: q.r, session: true, m };
      this.rivals[q.id] = npc; E.npcs.push(npc);
    }
    // letters (hidden until a Letter Hunt is live)
    const dot = SESSIONS[0];
    const gq = SESSIONS.find((q) => q.gates);
    this.gates = gq.gates.map(([x, y], i) => { const m = gateModel(); m.grp.position.set(x, y, gq.gateZ); m.grp.visible = false; S.add(m.grp); return { i, x, y, z: gq.gateZ, ...m }; });
    // lip tricks count for Lip Service
    const prev = g.combo.onAdd;
    g.combo.onAdd = (name, v) => { prev?.(name, v); this.onTrick(name); };
    this.letters = dot.letters.map(([ch, x, y, z]) => { const s = letterSprite(ch); s.position.set(x, y, z); s.visible = false; S.add(s); return { ch, s, p: V3(x, y, z), got: false }; });
  }

  // HUD label of the shared challenge timer
  label(q) { return `${q.who.toUpperCase()} · ${q.name.toUpperCase()}`; }
  fmt(lines, q) {
    const best = this.s[q.id].best;
    const bestTxt = best == null ? 'none yet' : `${best.toFixed(1)}s left`;
    return lines.map(([w, t]) => [w, t.replace('{t}', q.time).replace('{goal}', (q.goal || 0).toLocaleString()).replace('{best}', bestTxt)]);
  }
  talk(id) {
    const g = this.g, q = SESSIONS.find((x) => x.id === id); if (!q) return false;
    if (this.active || g.missions.challenge || g.runs?.active || g.skate?.active || g.crown?.active || g.deliveries?.active) { g.dialog([[q.who, 'Finish the run you\'re on first. I\'ll be right here.']]); return true; }
    const T = TALK[id], seen = this.s[id].seen;
    this.s[id].seen = true;
    g.dialog(this.fmt(seen ? T.again : T.hi, q), () => this.start(q), 'Start the run!');
    return true;
  }
  start(q) {
    const g = this.g;
    this.active = { q, t: q.time, got: 0, list: [], best: 0 };
    if (q.letters) for (const l of this.letters) { l.got = false; l.s.visible = true; }
    if (q.gates) { this.gates.forEach((gt) => { gt.grp.visible = true; }); this.prevX = g.player.pos.x; }
    g.audio.playTrack('challenge');
    g.hud.toast(`GO! ${q.name}: ${q.lips ? `${q.lips} different lip tricks` : q.gates ? 'seven gates, west to east' : q.letters ? 'grab S-C-R-A-P' : q.gaps ? `land ${q.gaps} different gaps` : `bank one ${q.goal.toLocaleString()} combo`}`);
    if (g.player.mode === 'foot') g.player.tryForm('board');
    this.hud();
  }
  hud() {
    const a = this.active, g = this.g; if (!a) return;
    const q = a.q;
    let text, won;
    if (q.lips) { text = `${a.got} / ${q.lips} lip tricks`; won = a.got >= q.lips; }
    else if (q.gates) { text = `${a.got} / ${q.gates.length} gates`; won = a.got >= q.gates.length; }
    else if (q.letters) { text = this.letters.map((l) => l.got ? l.ch : '·').join(' '); won = a.got >= 5; }
    else if (q.gaps) { text = `${a.got} / ${q.gaps} gaps`; won = a.got >= q.gaps; }
    else { const live = Math.max(a.best, g.combo.active ? g.combo.score : 0); text = `${Math.round(live).toLocaleString()} / ${q.goal.toLocaleString()}`; won = a.best >= q.goal; }
    g.hud.challengeText(true, Math.max(0, a.t), text, won, this.label(q));
  }
  onGap(id, name) {
    const a = this.active; if (!a || !a.q.gaps || a.list.includes(name)) return;
    a.list.push(name); a.got = a.list.length;
    this.g.hud.toast(`${a.got}/${a.q.gaps}: ${name}`, 'good');
    if (a.got >= a.q.gaps) this.end(true);
  }
  onTrick(name) {
    const a = this.active; if (!a || !a.q.lips || !LIP_NAMES.includes(name) || a.list.includes(name)) return;
    a.list.push(name); a.got = a.list.length;
    this.g.hud.toast(`${a.got}/${a.q.lips}: ${name}`, 'good');
    if (a.got >= a.q.lips) this.end(true);
  }
  onBank(score) {
    const a = this.active; if (!a || !a.q.goal) return;
    a.best = Math.max(a.best, score);
    if (a.best >= a.q.goal) this.end(true);
  }
  update(dt) {
    const g = this.g;
    // rival idles
    const t = g.entities.time;
    const r = this.rivals;
    if (r.dot) { r.dot.m.tail.rotation.y = Math.sin(t * 3) * 0.4; r.dot.m.head.position.y = 1.75 + Math.abs(Math.sin(t * 5)) * 0.04; }
    if (r.vex) { r.vex.m.head.rotation.z = Math.sin(t * 1.3) > 0.7 ? 0.35 : 0; r.vex.m.tail.rotation.y = Math.sin(t * 2) * 0.2; }
    if (r.bramble) { r.bramble.m.head.rotation.z = Math.sin(t * 1.1) * 0.12; r.bramble.m.head.rotation.x = Math.sin(t * 2.3) > 0.85 ? -0.25 : 0; }
    if (r.gully) { r.gully.m.head.rotation.y = Math.sin(t * 0.9) > 0.6 ? 0.5 : Math.sin(t * 0.7) < -0.8 ? -0.5 : 0; }
    if (r.penny) { r.penny.m.lamp.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 1.6 : 0.3; r.penny.g.position.y = r.penny.p.y + Math.sin(t * 2.2) * 0.04; }
    const a = this.active;
    if (a) {
      if (!g.talking) a.t -= dt;
      if (a.q.letters) {
        const P = g.player, c = P.pos.clone(); c.y += 0.8 + (P.rideHeight || 0);
        for (const l of this.letters) {
          if (l.got) continue;
          l.s.position.y = l.p.y + Math.sin(t * 3 + l.p.x) * 0.15;
          if (l.p.distanceTo(c) < 1.35) {
            l.got = true; l.s.visible = false; a.got++;
            g.fx.burst(l.p, [0xffd23f, 0xff4fa3], 18, 4); g.audio.bigCollect?.(); g.input.rumble(0.2, 0.3, 90);
            g.combo.add(`Letter ${l.ch}`, 150, 0.5);
            if (a.got >= 5) { this.end(true); return; }
          }
        }
      }
      if (a.q.gates) {
        // a gate counts when Kip's middle crosses its plane heading east, inside the hoop
        const P = g.player, x = P.pos.x, cy = P.pos.y + 0.9 + (P.rideHeight || 0) * 0.6;
        this.gates.forEach((gt, i) => {
          const next = i === a.got, done = i < a.got;
          gt.grp.visible = !done;
          gt.ring.material.color.setHex(next ? 0xffd23f : 0xff8a1a); gt.ring.material.opacity = next ? 1 : 0.35;
          gt.glow.material.opacity = next ? 0.18 + Math.sin(t * 8) * 0.06 : 0.04;
          gt.grp.scale.setScalar(next ? 1 + Math.sin(t * 6) * 0.03 : 1);
        });
        const gt = this.gates[a.got];
        if (gt && this.prevX < gt.x && x >= gt.x && Math.hypot(cy - gt.y, P.pos.z - gt.z) < 1.9) {
          a.got++;
          g.fx.burst(V3(gt.x, gt.y, gt.z), [0xffd23f, 0xff8a1a], 16, 4); g.audio.tone(660 + a.got * 80, 990 + a.got * 80, 0.12, 'triangle', 0.1); g.input.rumble(0.15, 0.25, 70);
          g.combo.add('Gate', 120, 0.25);
          if (a.got >= a.q.gates.length) { this.prevX = x; this.end(true); return; }
        }
        this.prevX = x;
      }
      if (a.t <= 0) {
        // a combo still rolling at the buzzer may still win the clinic: wait for it (up to 8 s)
        if (a.q.goal && g.combo.active && a.t > -8) { this.hud(); return; }
        if (a.q.goal && g.combo.active) g.combo.bank();
        if (this.active) this.end(false);
        return;
      }
      this.hud();
    }
  }
  end(won) {
    const a = this.active, g = this.g; if (!a) return;
    this.active = null;
    const q = a.q, st = this.s[q.id], T = TALK[q.id];
    for (const l of this.letters || []) l.s.visible = false;
    for (const gt of this.gates || []) gt.grp.visible = false;
    g.hud.challenge(false);
    g.audio.playTrack(g.districtTrack());
    const info = { left: Math.max(0, a.t), got: a.got, list: a.list, best: a.best, goal: q.goal };
    if (won) {
      const first = !st.done;
      st.done = true;
      if (q.letters || q.gates) st.best = Math.max(st.best ?? 0, info.left);
      else if (q.goal) st.best = Math.max(st.best ?? 0, a.best);
      g.celebrate(); g.audio.bigCollect?.(); g.fx.ring?.(g.player.pos.clone().add(V3(0, 0.5, 0)), 0xffd23f, 5);
      g.dialog([...T.win(info), ...(first ? T.first : [])], () => {
        if (first) {
          g.boltCount += q.reward.bolts; g.playground.give(q.reward.piece);
          g.hud.toast(`${q.name} cleared! +${q.reward.bolts} bolts and a ${q.reward.pieceName} for the Playground`, 'good');
          if (this.cleared === SESSIONS.length) g.hud.toast(`All ${SESSIONS.length} rivals beaten. Scrap City respects you.`, 'good');
        }
        g.save();
      });
    } else {
      g.dialog(T.lose(info), () => g.save());
    }
  }
  // Pause → City Goals
  render() {
    const el = document.querySelector('#sessList'); if (!el) return;
    el.innerHTML = SESSIONS.map((q) => {
      const s = this.s[q.id];
      const best = s.best == null ? '' : q.letters || q.gates ? ` · best ${s.best.toFixed(1)}s left` : q.goal ? ` · best ${Math.round(s.best).toLocaleString()}` : '';
      return `<li class="${s.done ? 'done' : ''}"><i>${s.done ? '✔' : ''}</i><span>${q.who}: ${q.name} <small>(${q.area}${best})</small></span><b>${q.reward.bolts}</b></li>`;
    }).join('');
    document.querySelector('#sessCount').textContent = `${this.cleared}/${SESSIONS.length}`;
  }
}
