// RUSH DELIVERIES: courier jobs from the Spoke & Spatula diner. Ladle, the badger on the griddle, hands Kip a
// parcel and a clock. Skate, run or climb it to the drop: a light beam marks it and the compass points at
// it. Some drops are on rooftops (climb a drainpipe), one order has two stops, and the hot soup spills if
// Kip bails. Arrive inside the limit and the customer pays; a quick drop earns bronze, silver or gold
// (paid once per tier per job, like the runs), and the best time per job is saved. Talk to Ladle for the
// next job, or pick any job from Pause → Rush Deliveries.
import * as THREE from 'three';
import { toon, outline } from './materials.js';
import { bakeGroup } from './builder.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function ol(mesh, w = 0.025) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }

// Ladle stands outside the diner door; jobs start here
export const HOME = [57.2, 48.6], FACE = Math.PI * 0.92;
// medal = share of the limit you used: gold within 60 %, silver within 80 %, bronze inside the limit
export const TIERS = [['Bronze', 1, 15], ['Silver', 0.8, 25], ['Gold', 0.6, 40]];
// stops: [x, y, z, who]. y is the floor at the drop (checked within 2.5 m up or down)
export const JOBS = [
  { id: 'fries', name: 'Poolside Fries', t: 35, blurb: 'chips for the bowl crowd at the Deep End', stops: [[92, -2.97, 72, 'the bowl crowd']] },
  { id: 'sandwich', name: 'Bolt Sandwich', t: 35, blurb: 'Glint wants it extra crunchy (junkyard)', stops: [[21, 0, 49, 'Glint']] },
  { id: 'snacks', name: 'Vert Snacks', t: 50, blurb: 'up on the deck of The Big Half', stops: [[100, 3.6, -17, 'Bramble']] },
  { id: 'grease', name: 'Doorbell Grease', t: 60, blurb: 'Moe\'s order: one tub of hinge grease', stops: [[-28, 0, -12, 'Moe']] },
  { id: 'picnic', name: 'Roof Picnic', t: 75, blurb: 'a rooftop on Shop Row: climb a drainpipe', roof: true, stops: [[38, 7.35, -46, 'the roof picnic']] },
  { id: 'crates', name: 'Crate Lunch', t: 70, blurb: 'Pinch\'s crew at the Container Docks', stops: [[-41, 0, 100, 'Pinch']] },
  { id: 'double', name: 'Double Order', t: 80, blurb: 'two stops: Nana on the plaza, then Cal at the canal', stops: [[7.5, 0, 18, 'Nana Rivet'], [7, 0, -57, 'Coo-Coo Cal']] },
  { id: 'soup', name: 'Hot Soup', t: 85, blurb: 'to the Playground, and DON\'T BAIL: it spills', soup: true, stops: [[-70, 0, 72, 'the Playground']] },
  { id: 'penthouse', name: 'Penthouse Pizza', t: 85, blurb: 'the tallest roof on Shop Row (west end)', roof: true, stops: [[-30, 9.35, -45, 'the penthouse']] },
];
const DROP_R = 2.6;
export const medalFor = (used, limit) => { let m = -1; TIERS.forEach(([, f], i) => { if (used <= limit * f + 1e-6) m = i; }); return m; };

const LINES = {
  hi: [['Ladle', 'You! With the board and the bouncy friend. You got legs? I got orders and no drivers.'],
    ['Ladle', 'Rush Deliveries. I give you a parcel and a clock. Follow the beam, drop it at the customer, they pay.'],
    ['Ladle', 'Quick drops tip better: gold, silver, bronze. Late is free food, and free food is MY money. Ready?']],
  busy: [['Ladle', 'You\'re mid-run, sugar. Finish that and come back hungry.']],
  done: [['Ladle', 'Every order, gold. You\'re the fastest thing in Scrap City and I\'m including the rats.'], ['Ladle', 'Still, the griddle never sleeps. Pick any job from the pause menu, or take another now.']],
};
const THANKS = ['Still warm! Nice.', 'Finally. Tell Ladle I said hi.', 'Ooh, extra napkins. Classy.', 'That was fast. Suspiciously fast.', 'Smells like the good stuff.'];

function ladleModel() { // badger short-order cook: paper hat, apron, a spatula, and a stack of parcels
  const g = new THREE.Group(), npc = new THREE.Group(), body = new THREE.Group(); npc.add(body);
  const fur = toon(0x6a6470), pale = toon(0xf1ebe2), dark = toon(0x221c28), apron = toon(0xf6f2ea), red = toon(0xe8503a), steel = toon(0xc8ccd8), card = toon(0xc89a62), tape = toon(0xffd23f);
  const torso = ol(M(new THREE.SphereGeometry(0.5, 16, 12), fur, 0, 0.85, 0)); torso.scale.set(1.05, 1.1, 0.95); body.add(torso);
  const ap = M(new THREE.SphereGeometry(0.42, 14, 10), apron, 0, 0.78, 0.2); ap.scale.set(1, 1.2, 0.55); body.add(ap);
  body.add(M(new THREE.BoxGeometry(0.22, 0.12, 0.05), red, 0, 0.75, 0.43));
  for (const sx of [-1, 1]) body.add(ol(M(new THREE.SphereGeometry(0.16, 10, 8), fur, 0.25 * sx, 0.16, 0.05), 0.02));
  const head = new THREE.Group(); head.position.set(0, 1.55, 0.05); body.add(head);
  head.add(ol(M(new THREE.SphereGeometry(0.34, 16, 12), pale, 0, 0, 0)));
  // the badger stripes: two dark bands over the eyes, back over the crown
  for (const sx of [-1, 1]) { const s = M(new THREE.SphereGeometry(0.345, 12, 10, 0, Math.PI * 0.25, 0, Math.PI * 0.7), dark, 0, 0, 0); s.rotation.y = sx * 0.55 - Math.PI * 0.125; head.add(s); }
  const sn = M(new THREE.ConeGeometry(0.13, 0.3, 10), pale, 0, -0.08, 0.36); sn.rotation.x = Math.PI / 2; head.add(sn);
  head.add(M(new THREE.SphereGeometry(0.055, 8, 6), dark, 0, -0.08, 0.52));
  for (const sx of [-1, 1]) {
    head.add(M(new THREE.SphereGeometry(0.05, 8, 6), toon(0xfff3e0), 0.12 * sx, 0.05, 0.28)); head.add(M(new THREE.SphereGeometry(0.026, 6, 4), dark, 0.12 * sx, 0.05, 0.32));
    head.add(ol(M(new THREE.SphereGeometry(0.08, 8, 6), fur, 0.27 * sx, 0.2, -0.04), 0.015));
  }
  // paper hat
  head.add(ol(M(new THREE.CylinderGeometry(0.3, 0.27, 0.22, 16), apron, 0, 0.3, -0.02), 0.015));
  head.add(M(new THREE.CylinderGeometry(0.305, 0.305, 0.05, 16), red, 0, 0.22, -0.02));
  // the spatula, waved about
  const arm = new THREE.Group(); arm.position.set(0.48, 1.05, 0.05); body.add(arm);
  arm.add(ol(M(new THREE.SphereGeometry(0.13, 10, 8), fur, 0, 0, 0), 0.02));
  arm.add(M(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), dark, 0.05, 0.3, 0.05));
  arm.add(ol(M(new THREE.BoxGeometry(0.2, 0.22, 0.02), steel, 0.05, 0.62, 0.05), 0.012));
  // the parcel stack on a crate beside Ladle (fixed)
  g.add(ol(M(new THREE.BoxGeometry(0.8, 0.5, 0.6), toon(0x8a6a4a), -1.0, 0.25, 0), 0.02));
  [[0, 0.62, 0, 0.5, 0.25, 0.4, 0.1], [0.03, 0.86, 0.02, 0.4, 0.22, 0.34, -0.2], [-0.02, 1.07, 0, 0.32, 0.2, 0.3, 0.35]].forEach(([x, y, z, w, h, d, r]) => {
    const b = ol(M(new THREE.BoxGeometry(w, h, d), card, -1.0 + x, y, z), 0.015); b.rotation.y = r; g.add(b);
    const t = M(new THREE.BoxGeometry(w + 0.01, h + 0.01, 0.06), tape, -1.0 + x, y, z); t.rotation.y = r; g.add(t);
  });
  for (const o of [g, npc]) o.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  bakeGroup(head); bakeGroup(arm); bakeGroup(body, [head, arm]); bakeGroup(g);
  return { g, npc, body, head, arm };
}

// the parcel Kip carries: cardboard, yellow tape, a little red RUSH label (soup: a steaming pot)
function parcelMesh(soup) {
  const g = new THREE.Group();
  if (soup) {
    g.add(ol(M(new THREE.CylinderGeometry(0.17, 0.15, 0.22, 14), toon(0xc8ccd8), 0, 0, 0), 0.012));
    g.add(M(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 14), toon(0x3a3446), 0, 0.12, 0));
    g.add(M(new THREE.SphereGeometry(0.03, 6, 4), toon(0xe8503a), 0, 0.15, 0));
  } else {
    g.add(ol(M(new THREE.BoxGeometry(0.36, 0.28, 0.24), toon(0xc89a62), 0, 0, 0), 0.012));
    g.add(M(new THREE.BoxGeometry(0.37, 0.29, 0.06), toon(0xffd23f), 0, 0, 0));
    g.add(M(new THREE.BoxGeometry(0.12, 0.08, 0.01), toon(0xe8503a), 0.1, 0.05, -0.125));
  }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}

// the drop beacon: a ring on the floor and a tall soft beam
function beaconMesh() {
  const g = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffb13a, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 40, 16, 1, true), beamMat); beam.position.y = 20; g.add(beam);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(DROP_R - 0.3, 0.08, 6, 36), new THREE.MeshBasicMaterial({ color: 0xffd23f })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; g.add(ring);
  const box = parcelMesh(false); box.position.y = 1.6; box.scale.setScalar(1.8); g.add(box);
  g.userData = { beam, ring, box };
  g.visible = false;
  return g;
}

export class Deliveries {
  constructor(game) {
    this.g = game; this.active = null; this.jobs = JOBS;
    this.s = { seen: false, jobs: {} };
  }
  serialize() { return this.s; }
  load(s) { if (s) { Object.assign(this.s, s); this.s.jobs ||= {}; } }
  st(id) { return this.s.jobs[id] || (this.s.jobs[id] = { best: 0, medal: -1 }); }
  get golds() { return JOBS.filter((q) => this.st(q.id).medal >= 2).length; }
  get delivered() { return JOBS.filter((q) => this.st(q.id).medal >= 0).length; }
  get total() { return JOBS.length; }
  // the next job Ladle offers: the first never delivered, else the first without gold, else the first
  next() { return JOBS.find((q) => this.st(q.id).medal < 0) || JOBS.find((q) => this.st(q.id).medal < 2) || JOBS[0]; }
  busy() { const g = this.g; return !!(g.sessions?.active || g.missions?.challenge || g.runs?.active || g.skate?.active || g.crown?.active); }

  build() {
    const g = this.g, W = g.world, E = g.entities;
    const y = W.ground(HOME[0], HOME[1], 3, { normal: V3() }).y;
    this.m = ladleModel();
    this.m.g.position.set(HOME[0], y, HOME[1]); this.m.g.rotation.y = FACE; g.scene.add(this.m.g);
    this.m.npc.position.set(HOME[0], y, HOME[1]); this.m.npc.rotation.y = FACE; g.scene.add(this.m.npc);
    this.npc = { id: 'ladle', name: 'Ladle', g: this.m.npc, p: V3(HOME[0], y, HOME[1]), r: 3.2, m: this.m };
    E.npcs.push(this.npc);
    this.beacon = beaconMesh(); g.scene.add(this.beacon);
  }
  objective() {
    const a = this.active; if (!a) return null;
    const [x, y, z, who] = a.q.stops[a.stop];
    return { text: `Deliver to ${who}${a.q.stops.length > 1 ? ` (stop ${a.stop + 1}/${a.q.stops.length})` : ''}${a.q.roof && a.stop === a.q.stops.length - 1 ? ': on the roof, climb a drainpipe' : ''}`, at: V3(x, y + 2, z) };
  }

  talk(id) {
    if (id !== 'ladle') return false;
    const g = this.g;
    if (this.active) { g.dialog([['Ladle', 'Why are you still HERE? Follow the beam! Go go go!']]); return true; }
    if (this.busy()) { g.dialog(LINES.busy); return true; }
    const q = this.next();
    const lines = this.s.seen ? [] : [...LINES.hi];
    if (this.s.seen && this.golds === JOBS.length) lines.push(...LINES.done);
    this.s.seen = true;
    lines.push(['Ladle', `${q.name}: ${q.blurb}. You've got ${q.t} seconds.${q.soup ? ' And it\'s HOT. Bail and it\'s soup on the pavement.' : ''}`]);
    g.dialog(lines, () => this.start(q), 'Take the job!');
    return true;
  }

  render() {
    const el = document.querySelector('#deliverList'); if (!el) return;
    el.innerHTML = JOBS.map((q) => {
      const st = this.st(q.id), m = st.medal;
      const tiers = TIERS.map(([n, f]) => `${n[0]} ${Math.floor(q.t * f)}s`).join(' · ');
      return `<button class="run" data-job="${q.id}"><span><b>${q.name}</b><small>${q.blurb}</small></span><em class="medal m${m}">${m >= 0 ? TIERS[m][0] : '—'}</em><i>${st.best ? `best ${st.best.toFixed(1)} s` : 'not delivered yet'}</i><ul class="sg"><li>${tiers}</li></ul></button>`;
    }).join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => this.pick(b.dataset.job)));
    const sum = document.querySelector('#deliverSum'); if (sum) sum.textContent = `Delivered ${this.delivered}/${JOBS.length} · gold ${this.golds}/${JOBS.length}`;
  }
  // from the pause panel: Kip is put at Ladle's counter and the clock starts
  pick(id) {
    const g = this.g;
    if (this.busy() || this.active) { g.hud.toast('Finish the run you\'re on first'); return; }
    g.pause(false);
    const P = g.player;
    P.setMode('board', true);
    P.pos.set(HOME[0] - 0.5, this.npc.p.y + 0.05, HOME[1] - 2.2); P.vel.set(0, 0, 0); P.yaw = Math.PI;
    P.state = 'air'; P.groundCol = null; P.flip = null; P.grabbing = null; P.special = null;
    g.moxie.pos.copy(P.pos); g.camRig.yaw = P.yaw; g.camRig.snap(P);
    this.start(JOBS.find((q) => q.id === id));
  }
  start(q) {
    const g = this.g;
    this.active = { q, t: 0, stop: 0, paid: 0 };
    this.parcel ||= { box: parcelMesh(false), soup: parcelMesh(true) };
    this.attach(q.soup ? this.parcel.soup : this.parcel.box);
    this.showBeacon();
    g.audio.playTrack('challenge');
    g.hud.toast(`GO! ${q.name}: ${q.t} s. Follow the beam`, 'good');
    this.hud();
  }
  attach(mesh) {
    const k = this.g.kip, bone = k?.bones?.chest || k?.bones?.spine;
    for (const p of [this.parcel.box, this.parcel.soup]) if (p.parent) p.parent.remove(p);
    if (!mesh) return;
    if (bone) { mesh.position.set(0, 0.12, -0.3); mesh.rotation.set(0.15, 0, 0); bone.add(mesh); }
  }
  showBeacon() {
    const a = this.active, b = this.beacon;
    if (!a) { b.visible = false; return; }
    const [x, y, z] = a.q.stops[a.stop];
    b.position.set(x, y, z); b.visible = true;
  }
  hud() {
    const a = this.active, g = this.g; if (!a) return;
    const left = a.q.t - a.t, m = medalFor(a.t, a.q.t), want = TIERS[m]?.[0] || '';
    const [x, , z] = a.q.stops[a.stop], d = Math.hypot(g.player.pos.x - x, g.player.pos.z - z);
    const text = `${Math.round(d)} m to go · ${m >= 0 ? `${want} pace` : 'late!'}${a.q.stops.length > 1 ? ` · stop ${a.stop + 1}/${a.q.stops.length}` : ''}`;
    g.hud.challengeText(true, Math.max(0, left), text, m >= 2, `RUSH DELIVERY · ${a.q.name.toUpperCase()}`);
  }
  // Kip bailed: the soup spills
  bailed() {
    const a = this.active; if (!a || !a.q.soup) return;
    this.fail('The soup went everywhere. Ladle\'s going to hear about this.');
  }
  update(dt) {
    const g = this.g, a = this.active;
    // Ladle waves the spatula; the beacon pulses
    if (this.m) { const t = g.entities.time; this.m.arm.rotation.z = -0.3 + Math.sin(t * 3.2) * 0.35; this.m.head.rotation.z = Math.sin(t * 1.3) * 0.06; }
    if (!a) return;
    const b = this.beacon.userData, t = g.entities.time;
    b.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.06); b.box.rotation.y = t * 1.5; b.box.position.y = 1.6 + Math.sin(t * 2.4) * 0.15;
    b.beam.material.opacity = 0.34 + Math.sin(t * 3) * 0.08;
    if (!g.talking && !g.dlg) a.t += dt;
    if (a.q.soup && g.player.state === 'bail') { this.bailed(); return; }
    const P = g.player, [x, y, z, who] = a.q.stops[a.stop];
    if (Math.hypot(P.pos.x - x, P.pos.z - z) < DROP_R && Math.abs(P.pos.y - y) < 2.5) {
      if (a.t > a.q.t) { this.fail(`Late! ${who} ate it cold and isn't paying.`); return; }
      g.audio.collect?.(); g.input?.rumble?.(0.3, 0.4, 140); g.fx?.dust?.(P.pos, 8);
      if (a.stop < a.q.stops.length - 1) { a.stop++; this.showBeacon(); g.hud.toast(`Dropped off with ${who}! Next stop: ${a.q.stops[a.stop][3]}`, 'good'); this.hud(); return; }
      this.finish(who); return;
    }
    if (a.t > a.q.t + 0.001 && !a.lateTold) { a.lateTold = true; g.hud.toast('Out of time! Get it there anyway, but nobody\'s paying for cold food', 'bad'); }
    if (a.t > a.q.t + 20) { this.fail('Twenty seconds late. The customer gave up and ordered somewhere else.'); return; }
    this.hud();
  }
  stop() {
    this.active = null;
    this.attach(null); this.beacon.visible = false;
    this.g.hud.challenge(false);
    this.g.audio.playTrack(this.g.districtTrack());
  }
  finish(who) {
    const a = this.active, g = this.g, q = a.q, used = a.t;
    this.stop();
    const st = this.st(q.id), m = medalFor(used, q.t), was = st.medal, best = !st.best || used < st.best;
    if (best) st.best = Math.round(used * 10) / 10;
    let bolts = 0;
    for (let i = was + 1; i <= m; i++) bolts += TIERS[i][2];
    if (m > was) st.medal = m;
    g.boltCount += bolts;
    const lines = [[who === 'the bowl crowd' || who.startsWith('the ') ? 'Customer' : who, THANKS[Math.floor(Math.random() * THANKS.length)]],
      ['Rush Delivery', `${q.name}: ${used.toFixed(1)} s of ${q.t}. ${TIERS[m][0]}!${best ? ' New best!' : ` Best: ${st.best.toFixed(1)} s.`}${bolts ? ` First ${TIERS[m][0].toLowerCase()} on this job: +${bolts} bolts.` : ''}`]];
    if (m < 2) lines.push(['Rush Delivery', `Gold needs ${Math.floor(q.t * TIERS[2][1])} s or less. Ladle has more orders at the diner.`]);
    else if (this.golds === JOBS.length) lines.push(['Rush Delivery', 'Every job delivered for gold. Ladle is naming a sandwich after you.']);
    g.audio.bigCollect?.(); g.celebrate?.();
    g.dialog(lines);
    g.save();
  }
  fail(why) {
    const g = this.g, q = this.active.q;
    this.stop();
    g.audio.bail?.();
    g.dialog([['Rush Delivery', `${q.name} failed. ${why}`], ['Rush Delivery', 'Talk to Ladle at the diner to try again.']]);
  }
  cancel() { if (this.active) { this.stop(); this.g.hud.toast('Delivery dropped'); } }
}
