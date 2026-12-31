// Pastimes: small, optional things to do outdoors.
//  • Kite flying: buy a kite at the beach stand, then fly it anywhere open (beach, meadows, hills). Tug (Interact)
//    when the line is taut to climb, don't over-pull, and catch the "Loop!" prompts for tricks. Windy days fly higher.
//  • Sandcastles: three plots on the town beach. Pick a base, towers and extras (shell windows, sea-glass gems, a
//    driftwood bridge, a moat, a flag), then watch it rise. It lasts until the tide comes in overnight.
//  • Plein-air painting: easels at four beauty spots. Paint the view in front of you – the game captures what your
//    camera sees and repaints it in brush strokes, stroke by stroke on the easel. Paintings go to storage to hang.
import * as THREE from 'three';
import { BUILDINGS } from '../world/layout.js';
import { groundUnder } from '../world/world.js';
import { FURNITURE } from './homedecor.js';
import { PICS } from '../gen/furniture.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, cone, torus } from '../gen/geo.js';
import { clamp, fmtMoney, pick } from '../core/util.js';

const KITE_STAND = [-22, 110], KITE_PRICE = 45, FLIGHT = 45;
const KITE_COLS = [['coral', 'butter'], ['teal', 'cream'], ['lilac', 'mint'], ['sky', 'mustard'], ['rose', 'white']];
const PLOTS = [[-3.4, 114.8], [-0.4, 117.8], [15, 112.8]]; // out on the sand, clear of the huts, the bonfire and the ball game
export const EASELS = [
  { id: 'lighthouse', name: 'Lighthouse Point', x: 79, z: 126, look: [40, 218] },
  { id: 'overlook', name: 'Ridge Overlook', x: -97.5, z: -153.5, look: [6, 10] },
  { id: 'pier', name: 'the pier end', x: 30, z: 131.5, y: 1.08, look: [34, 230] },
  { id: 'meadow', name: 'the western meadow', x: -114, z: 54, look: [-60, -100] },
];
export const CANVAS_SLOTS = 12;
const BASES = [
  { id: 'round', name: 'Round mound', pts: 10 }, { id: 'keep', name: 'Square keep', pts: 14 }, { id: 'wall', name: 'Long curtain wall', pts: 16 },
];
const EXTRAS = [
  { id: 'moat', name: 'Dig a moat', pts: 12 }, { id: 'flag', name: 'Plant a flag', pts: 6 },
  { id: 'shells', name: 'Shell windows', need: ['seashell', 2], pts: 14 }, { id: 'gems', name: 'Sea-glass gems', need: ['seaglass', 1], pts: 16 }, { id: 'bridge', name: 'Driftwood bridge', need: ['wood', 1], pts: 12 },
];
const RANKS = [[90, 'Grand Citadel'], [70, 'Seaside Castle'], [50, 'Sturdy Fort'], [30, 'Little Keep'], [0, 'Sand Hut']];
const sandM = () => M('ceramic', '#E3CFA3', 'sandc'), wetM = () => M('ceramic', '#C9B28A', 'sandw');

export class Pastimes {
  constructor(game) {
    this.game = game; this.t = 0; this.kites = {}; this.castles = [null, null, null]; this.paint = {};
    const H = game.world.height, col = game.world.col;
    // ---- kite stand
    const [kx, kz] = KITE_STAND, ky = H(kx, kz), st = group(game.scene, { p: [kx, ky, kz], r: [0, 0.4, 0], name: 'kite_stand' });
    part(st, roundedBox(1.4, 0.9, 0.7, 0.1), M('wood', 'sand'), { p: [0, 0.45, 0] });
    for (const s of [-1, 1]) part(st, cyl(0.04, 0.04, 2.2, 6), M('brass'), { p: [s * 0.62, 1.1, -0.25] });
    part(st, roundedBox(1.5, 0.08, 0.3, 0.03), M('enamel', 'teal'), { p: [0, 2.2, -0.25] });
    KITE_COLS.slice(0, 3).forEach((c, i) => { const k = this.kiteMesh(c); k.scale.setScalar(0.6); k.position.set(-0.45 + i * 0.45, 1.55 + (i % 2) * 0.2, -0.22); st.add(k); });
    col.add({ type: 'box', x: kx, z: kz, hx: 0.75, hz: 0.4, rot: 0.4, y0: ky - 1, y1: ky + 1 });
    game.interactions.add({ id: 'kite_stand', pos: { x: kx + Math.sin(0.4) * 1.1, y: ky, z: kz + Math.cos(0.4) * 1.1 }, r: 2.0, prio: 0.4, label: () => (this.data.kite ? '🪁 Kite stand · tips and a new tail' : `🪁 Buy a kite · ${fmtMoney(KITE_PRICE)}`), act: (p) => this.stand(p) });
    for (const slot of [0, 1]) {
      // kite: prio -4, like a meteor wish, so it only offers itself when nothing else is in reach
      game.interactions.add({ id: 'kite_fly' + slot, pos: () => { const p = game.players[slot]; return p && this.canFly(p) ? p.pos : null; }, r: 1.5, prio: -4, label: (p) => (p.slot === slot ? '🪁 Fly your kite' : null), act: (p) => this.fly(p) });
      game.interactions.add({ id: 'kite_tug' + slot, noAnim: true, pos: () => { const p = game.players[slot]; return p && this.kites[slot] ? p.pos : null; }, r: 3, prio: 4, label: (p) => (p.slot === slot ? (this.kites[slot].prompt ? '🌀 Loop!' : '🪁 Tug') : null), act: (p) => this.tug(p) });
    }
    // ---- sandcastle plots
    PLOTS.forEach(([x, z], i) => {
      // the beach slopes to the sea: the plot lies along the sand (it used to hang half a metre over the low side,
      // and its walk-on top held people up in the air there), and a castle sits down into the sand at its lowest corner
      const y = groundUnder(H, x, z, 0.45, 0.25), mark = group(game.scene, { p: [x, H(x, z), z], name: 'castle_plot' + i });
      mark.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), game.world.terrain.normal(x, z));
      part(mark, cyl(1.2, 1.25, 0.04, 20), wetM(), { p: [0, 0.01, 0], cast: false });
      const pail = group(mark, { p: [1.3, 0, 0.6] }); part(pail, cyl(0.16, 0.12, 0.25, 12), M('enamel', ['coral', 'teal', 'mustard'][i]), { p: [0, 0.125, 0] }); part(pail, torus(0.15, 0.01, 4, 12, Math.PI), M('brass'), { p: [0, 0.25, 0] });
      part(mark, roundedBox(0.08, 0.02, 0.4, 0.01), M('enamel', 'butter'), { p: [1.6, 0.12, 0.3], r: [0.4, 0.3, 0] });
      col.add({ type: 'circle', x, z, r: 2.1, y0: groundUnder(H, x, z, 2.1, 0.9) - 1, y1: groundUnder(H, x, z, 2.1, 0.9) - 0.3 }); // keeps the grass off the plot; its top stays under the sand so it never holds anyone up
      this.castles[i] = { i, x, z, y, root: null, built: null };
      game.interactions.add({ id: 'castle' + i, pos: { x, y, z: z - 1.5 }, r: 2.2, prio: 0.3, label: () => { const c = this.castles[i]; return c.building ? null : c.built ? `🏰 ${c.built.rank} · ${c.built.score} pts` : '🏰 Build a sandcastle'; }, act: (p) => this.castleMenu(p, i) });
    });
    // ---- easels
    this.easels = EASELS.map((E) => {
      const y = E.y !== undefined ? E.y : H(E.x, E.z), yaw = Math.atan2(E.look[0] - E.x, E.look[1] - E.z);
      const o = group(game.scene, { p: [E.x, y, E.z], r: [0, yaw, 0], name: 'easel_' + E.id });
      for (const a of [-0.35, 0.35]) part(o, cyl(0.025, 0.03, 1.7, 6), M('wood', 'honey'), { p: [Math.sin(a) * 0.35, 0.8, 0], r: [0, 0, a * 0.6] });
      part(o, cyl(0.025, 0.03, 1.7, 6), M('wood', 'honey'), { p: [0, 0.8, 0.35], r: [-0.35, 0, 0] });
      part(o, roundedBox(0.8, 0.05, 0.08, 0.02), M('wood', 'rust'), { p: [0, 0.88, -0.04] });
      const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const cx = cv.getContext('2d'); cx.fillStyle = '#F6EEDC'; cx.fillRect(0, 0, 240, 160);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      part(o, roundedBox(0.86, 0.6, 0.04, 0.01), M('wood', 'sand'), { p: [0, 1.22, -0.06], r: [-0.12, 0, 0] });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.54), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); face.position.set(0, 1.22, -0.085); face.rotation.set(-0.12, Math.PI, 0); o.add(face);
      part(o, roundedBox(0.28, 0.02, 0.2, 0.01), M('porcelain', 'cream'), { p: [0.25, 0.9, -0.12] });
      for (let k = 0; k < 4; k++) part(o, sphere(0.022, 6, 5), M('ceramic', ['coral', 'teal', 'butter', 'sky'][k]), { p: [0.17 + k * 0.05, 0.915, -0.12] });
      col.add({ type: 'circle', x: E.x, z: E.z, r: 0.45, y0: y - 1, y1: y + 1.7 });
      const stand = { x: E.x - Math.sin(yaw) * 0.85, z: E.z - Math.cos(yaw) * 0.85 }; // close enough to reach the canvas
      const ea = { ...E, y, yaw, o, cv, cx, tex, stand };
      game.interactions.add({ id: 'easel_' + E.id, pos: { x: stand.x, y, z: stand.z }, r: 1.8, prio: 0.35, label: () => (this.busyEasel(ea) ? null : `🎨 Paint the view from ${E.name}`), act: (p) => this.startPaint(p, ea) });
      return ea;
    });
    game.bus.on('newDay', () => { for (const c of this.castles) this.clearCastle(c); });
  }
  get data() { const st = this.game.state, d = st.pastimes || (st.pastimes = {}); d.kiteBest = d.kiteBest || 0; d.flights = d.flights || 0; d.loops = d.loops || 0; d.castleBest = d.castleBest || 0; d.castles = d.castles || 0; d.paintings = d.paintings || []; return d; }
  load() { this.data.paintings.forEach((pt, i) => { if (pt) PICS[i] = pt.url; }); }
  // ================================================================= kites
  kiteMesh([c1, c2]) {
    const k = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.lineTo(0.36, 0.05); sh.lineTo(0, -0.55); sh.lineTo(-0.36, 0.05); sh.closePath();
    const g = new THREE.ShapeGeometry(sh), m1 = M('enamel', c1, 'kite'); m1.side = THREE.DoubleSide;
    k.add(new THREE.Mesh(g, m1));
    const tri = new THREE.Shape(); tri.moveTo(0, 0.5); tri.lineTo(0.36, 0.05); tri.lineTo(0, 0.05); tri.closePath(); const m2 = M('enamel', c2, 'kite2'); m2.side = THREE.DoubleSide;
    const t1 = new THREE.Mesh(new THREE.ShapeGeometry(tri), m2); t1.position.z = 0.005; k.add(t1); const t2 = t1.clone(); t2.scale.set(-1, -1, 1); t2.position.y = 0.1; k.add(t2);
    part(k, cyl(0.008, 0.008, 1.05, 4), M('wood', 'rust'), { p: [0, -0.02, 0.01] }); part(k, cyl(0.008, 0.008, 0.72, 4), M('wood', 'rust'), { p: [0, 0.05, 0.01], r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 4; i++) part(k, sphere(0.04, 6, 4), M('enamel', i % 2 ? c1 : c2), { p: [0, -0.7 - i * 0.22, 0] }).scale.set(1.6, 0.6, 0.3);
    return k;
  }
  stand(p) {
    const g = this.game, d = this.data;
    if (!d.kite) {
      if (g.state.funds < KITE_PRICE) { g.toast(p, `A kite costs ${fmtMoney(KITE_PRICE)}.`); return; }
      g.addFunds(-KITE_PRICE, 'A beach kite'); d.kite = 1; g.banner(p, '🪁 A kite of your own!', 'Fly it anywhere open – beach, meadows, the hills. Tug when the line is taut; catch the loops.'); return;
    }
    d.kiteCol = ((d.kiteCol || 0) + 1) % KITE_COLS.length;
    g.toast(p, `🪁 New tail ribbons (${KITE_COLS[d.kiteCol].join(' & ')}). Best height so far: ${Math.round(d.kiteBest)} m. Windy days fly higher, and so do hilltops.`);
  }
  /** Why this player can't fly a kite right here (null when they can). */
  flyWhy(p) {
    if (!this.data.kite) return 'You need a kite first';
    if (p.loc !== 'world' || p.vehicle || p.mode !== 'foot') return 'Kites need open sky';
    if (this.kites[p.slot] || this.paint[p.slot] || p.emote === 'kneel') return 'You have your hands full';
    if (Math.hypot(p.pos.x - 6, p.pos.z - 10) < 40) return 'Too close to town – try the beach or the meadows';
    for (const b of BUILDINGS) if (Math.hypot(p.pos.x - b.x, p.pos.z - b.z) < 13) return 'Too close to the buildings';
    if (p.pos.y <= 0.2) return 'Find dry ground';
    return null;
  }
  // the prompt only offers itself once you've stood still in an open spot for a moment
  canFly(p) { return !p.dialog && !p.carry && (p.idleT || 0) > 1.2 && !this.flyWhy(p); }
  wind() { const w = this.game.weather && this.game.weather.plan(this.game.state.day).kind; return w === 'showers' || w === 'overcast' ? 1.25 : w === 'rain' ? 1.4 : w === 'fog' ? 0.8 : 1; }
  fly(p) {
    if (this.flyWhy(p)) { this.game.toast(p, `🪁 ${this.flyWhy(p)}.`); return; }
    if (this.game.emotes && p.emote) this.game.emotes.stop(p);
    const g = this.game, d = this.data, cols = KITE_COLS[d.kiteCol || 0], mesh = this.kiteMesh(cols); g.scene.add(mesh); mesh.scale.setScalar(1.8);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 14 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#F6EEDC', transparent: true, opacity: 0.8 })); line.frustumCulled = false; g.scene.add(line);
    const alt = clamp((p.pos.y - 2) / 20, 0, 1);
    this.kites[p.slot] = { p, mesh, line, t: 0, h: 5, top: 5, ten: 0.35, wind: this.wind() * (1 + alt * 0.35), x0: p.pos.x, z0: p.pos.z, loops: 0, tugs: 0, prompt: 0, promptAt: 6 + Math.random() * 4, loopT: 0, flash: '', flashT: 0, dir: p.yaw };
    p.rig.pitch = -0.25;
    p.vel.set(0, p.vel.y, 0); p.holdFor('spool', 0.5, null, true); p.anim.play('kite', 0.8); g.toast(p, '🪁 Up it goes! Tug (Interact) when the line is taut.');
  }
  tug(p) {
    const K = this.kites[p.slot]; if (!K) return;
    const g = this.game;
    p.anim.play('tug', 0.4);
    if (K.prompt > 0) { K.prompt = 0; K.loops++; K.loopT = 1.2; K.h += 3; K.flash = 'Loop!'; K.flashT = 0.8; g.audio.sfx('chime'); this.data.loops++; return; }
    K.tugs++;
    if (K.ten > 0.92) { K.h = Math.max(3, K.h - 4); K.ten = 0.2; K.flash = 'Too hard – the line slips!'; K.flashT = 0.9; g.audio.tone(140, 0.15, { type: 'square', vol: 0.04 }); return; }
    if (K.ten >= 0.5) { const gain = (2.2 + (K.ten - 0.5) * 6) * K.wind; K.h += gain; K.flash = K.ten > 0.75 ? 'Perfect tug!' : 'Nice'; K.flashT = 0.5; g.audio.tone(520 + K.h * 6, 0.12, { type: 'triangle', vol: 0.06 }); }
    else { K.h += 0.5; K.flash = 'Slack…'; K.flashT = 0.4; }
    K.ten = Math.min(1, K.ten + 0.28);
  }
  land(slot, early) {
    const g = this.game, K = this.kites[slot]; if (!K) return; delete this.kites[slot];
    g.scene.remove(K.mesh); g.scene.remove(K.line); K.line.geometry.dispose();
    if (early) { g.toast(K.p, '🪁 You reel the kite in.'); return; }
    const d = this.data, top = Math.round(K.top), rec = top > d.kiteBest; d.flights++; if (rec) d.kiteBest = top;
    g.banner(K.p, `🪁 ${top} m high${rec ? ' – a new record!' : ''}`, `${K.loops} loop${K.loops === 1 ? '' : 's'} · ${K.wind > 1.2 ? 'a blustery day' : K.wind < 0.9 ? 'a still day' : 'a good breeze'}`);
    if (g.cozy) g.cozy.tick('kite');
    if (top >= 30 && g.toys && g.toys.cheerNpcs) g.toys.cheerNpcs(K.p.pos.x, K.p.pos.z, 20);
  }
  updateKites(dt) {
    for (const slot of Object.keys(this.kites)) {
      const K = this.kites[slot], p = K.p; K.t += dt; K.flashT -= dt; K.loopT -= dt;
      if (p.loc !== 'world' || p.vehicle || Math.hypot(p.pos.x - K.x0, p.pos.z - K.z0) > 10) { this.land(slot, true); continue; }
      const gust = 0.5 + 0.5 * Math.sin(K.t * 1.3) * Math.sin(K.t * 0.37 + 1) + (Math.sin(K.t * 3.1) > 0.85 ? 0.25 : 0);
      K.ten = clamp(K.ten + (gust * 0.42 * K.wind - 0.2) * dt - (K.ten > 0.4 ? 0.05 * dt : 0), 0, 1);
      if (K.ten < 0.25) K.h = Math.max(3, K.h - dt * 0.9);
      K.h = Math.min(K.h, 64); K.top = Math.max(K.top, K.h);
      if (K.prompt > 0) { K.prompt -= dt; if (K.prompt <= 0) { K.flash = 'Missed the loop'; K.flashT = 0.5; } }
      else if (K.t > K.promptAt) { K.prompt = 1.4; K.promptAt = K.t + 6 + Math.random() * 5; }
      const dir = K.dir + Math.sin(K.t * 0.2) * 0.3, dist = 4 + K.h * 0.75, sway = Math.sin(K.t * 1.7) * (1 + K.h * 0.04);
      const kx = p.pos.x + Math.sin(dir) * dist + Math.cos(dir) * sway, kz = p.pos.z + Math.cos(dir) * dist - Math.sin(dir) * sway, ky = p.pos.y + 1.4 + K.h;
      K.mesh.position.set(kx, ky, kz); K.mesh.rotation.set(0, dir + Math.PI, Math.sin(K.t * 2.1) * 0.25 + (K.loopT > 0 ? (1.2 - K.loopT) * Math.PI * 1.67 : 0));
      // the line runs from the spool in the player's hands
      p.holdFor('spool', 0.3, null, true);
      if (p.anim.action !== 'tug' || p.anim.actionT > p.anim.actionDur) p.anim.keep('kite', 0.4);
      if (p.ch.held && p.heldType === 'spool') p.ch.held.getWorldPosition(this.v3 || (this.v3 = new THREE.Vector3())); else (this.v3 || (this.v3 = new THREE.Vector3())).set(p.pos.x + Math.sin(p.yaw) * 0.35, p.pos.y + 1.45, p.pos.z + Math.cos(p.yaw) * 0.35);
      const hx = this.v3.x, hy = this.v3.y, hz = this.v3.z, pos = K.line.geometry.attributes.position, sag = (1 - K.ten) * (1 + K.h * 0.08);
      for (let i = 0; i < 14; i++) { const u = i / 13; pos.setXYZ(i, hx + (kx - hx) * u, hy + (ky - hy) * u - Math.sin(u * Math.PI) * sag, hz + (kz - hz) * u); }
      pos.needsUpdate = true;
      if (K.t > FLIGHT) this.land(slot);
    }
  }
  // ================================================================= sandcastles
  castleMenu(p, i) {
    const g = this.game, c = this.castles[i];
    if (c.built) { g.toast(p, `🏰 ${c.built.rank} (${c.built.score} pts). The tide will take it tonight. Best ever: ${this.data.castleBest} pts.`); return; }
    const plan = p.castlePlan = { base: null, towers: 0, extras: {} };
    const step1 = () => { p.dialog = { kind: 'shop', title: 'Sandcastle', sub: 'Step 1 · the base', sel: 0, text: 'Pack the wet sand down. What are you building?', options: [...BASES.map((b) => ({ label: `🏖️ ${b.name}`, fn: () => { plan.base = b; step2(); } })), { label: 'Not now', fn: () => g.dialogue.close(p) }] }; };
    const step2 = () => { p.dialog = { kind: 'shop', title: 'Sandcastle', sub: 'Step 2 · towers', sel: 1, text: 'Towers take patience – the more you add, the longer it takes.', options: [1, 2, 4].map((n) => ({ label: `🏰 ${n} tower${n > 1 ? 's' : ''}`, fn: () => { plan.towers = n; step3(); } })) }; };
    const step3 = () => {
      const opts = EXTRAS.map((e) => { const have = !e.need || (p.rec.inv[e.need[0]] || 0) >= e.need[1]; return { label: `${plan.extras[e.id] ? '✅' : '◻'} ${e.name}${e.need ? ` (${e.need[1]} ${e.need[0] === 'wood' ? 'branch' : e.need[0] === 'seaglass' ? 'sea glass' : 'seashells'})` : ''}`, disabled: !have && !plan.extras[e.id], hint: have ? `+${e.pts} pts` : 'You need the materials for this one', fn: () => { plan.extras[e.id] = !plan.extras[e.id]; step3(); p.dialog.sel = EXTRAS.indexOf(e); } }; });
      opts.push({ label: '🪣 Build it!', fn: () => { g.dialogue.close(p); this.build(p, c, plan); } });
      p.dialog = { kind: 'shop', title: 'Sandcastle', sub: 'Step 3 · finishing touches', sel: EXTRAS.length, text: 'Add any finishing touches, then build.', options: opts };
    };
    step1();
  }
  build(p, c, plan) {
    const g = this.game;
    for (const e of EXTRAS) if (plan.extras[e.id] && e.need) { if ((p.rec.inv[e.need[0]] || 0) < e.need[1]) plan.extras[e.id] = false; else p.give(e.need[0], -e.need[1]); }
    const steps = this.castleSteps(plan);
    this.clearCastle(c); c.root = group(g.scene, { p: [c.x, c.y, c.z], r: [0, Math.PI, 0], name: 'sandcastle' });
    c.building = { p, steps, i: 0, t: 0, plan };
    // kneel down in the sand facing the castle
    p.pos.set(c.x, c.y, c.z - 1.6); p.vel.set(0, 0, 0); p.yaw = 0; p.emote = 'kneel';
    g.toast(p, '🏖️ Patting it into shape… (move to leave it half-built)');
  }
  castleSteps(plan) {
    const S = [], b = plan.base.id, add = (fn) => S.push(fn), sm = sandM(), wm = wetM();
    if (plan.extras.moat) add((r) => { part(r, torus(1.0, 0.12, 6, 28), wm, { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0], cast: false }); });
    if (b === 'round') add((r) => { part(r, cyl(0.62, 0.72, 0.35, 18), sm, { p: [0, 0.17, 0] }); part(r, cyl(0.42, 0.5, 0.3, 16), sm, { p: [0, 0.48, 0] }); });
    else if (b === 'keep') add((r) => { part(r, roundedBox(1.0, 0.45, 1.0, 0.06), sm, { p: [0, 0.22, 0] }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; part(r, roundedBox(0.14, 0.12, 0.14, 0.02), sm, { p: [Math.cos(a) * 0.48, 0.5, Math.sin(a) * 0.48] }); } });
    else add((r) => { part(r, roundedBox(1.5, 0.4, 0.4, 0.05), sm, { p: [0, 0.2, -0.2] }); for (let i = 0; i < 7; i++) part(r, roundedBox(0.12, 0.12, 0.4, 0.02), sm, { p: [-0.66 + i * 0.22, 0.46, -0.2] }); part(r, roundedBox(0.7, 0.55, 0.6, 0.05), sm, { p: [0, 0.27, 0.25] }); });
    const spots = plan.towers === 1 ? [[0, 0]] : plan.towers === 2 ? [[-0.55, 0.1], [0.55, 0.1]] : [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]];
    const baseH = b === 'round' ? 0.63 : b === 'keep' ? 0.45 : 0.4;
    for (const [x, z] of spots) add((r) => { const hgt = plan.towers === 1 ? 0.7 : 0.5, y0 = plan.towers === 1 ? baseH : 0; part(r, cyl(0.16, 0.2, hgt, 12), sm, { p: [x, y0 + hgt / 2, z] }); part(r, cone(0.2, 0.3, 12), sm, { p: [x, y0 + hgt + 0.15, z] }); r.userData.tops = (r.userData.tops || []).concat([[x, y0 + hgt + 0.3, z]]); });
    if (plan.extras.shells) add((r) => { for (const [x, y, z] of r.userData.tops || []) part(r, torus(0.04, 0.012, 4, 10), M('ceramic', 'blush'), { p: [x, y - 0.35, z + 0.18] }); });
    if (plan.extras.gems) add((r) => { for (const [x, y, z] of r.userData.tops || []) part(r, new THREE.OctahedronGeometry(0.045, 0), M('glass', 'mint'), { p: [x, y - 0.5, z + 0.19] }); });
    if (plan.extras.bridge) add((r) => { part(r, roundedBox(0.3, 0.03, 0.6, 0.01), M('wood', 'honey'), { p: [0, 0.07, 0.95], r: [0.12, 0, 0] }); });
    if (plan.extras.flag) add((r) => { const t = (r.userData.tops || [[0, 1, 0]])[0]; part(r, cyl(0.008, 0.008, 0.4, 4), M('wood', 'rust'), { p: [t[0], t[1] + 0.2, t[2]] }); part(r, roundedBox(0.18, 0.11, 0.01, 0.005), M('enamel', 'coral'), { p: [t[0] + 0.09, t[1] + 0.34, t[2]] }); });
    return S;
  }
  updateCastles(dt) {
    const g = this.game;
    for (const c of this.castles) {
      const B = c.building; if (!B) continue; const p = B.p; B.t += dt;
      if (p.loc !== 'world' || p.emote !== 'kneel' || Math.hypot(p.pos.x - c.x, p.pos.z - c.z) > 5) { g.toast(p, 'You get up and leave the castle half-built.'); this.finishCastle(c); continue; }
      p.anim.keep('pat', 0.5);
      if (B.t > 1.1) { B.t = 0; if (B.i < B.steps.length) { B.steps[B.i++](c.root); g.audio.tone(200 + B.i * 40, 0.08, { type: 'sine', vol: 0.05 }); if (g.toys && g.toys.sparks) for (let k = 0; k < 10; k++) g.toys.sparks.emit(c.x + (Math.random() - 0.5), c.y + 0.3, c.z + (Math.random() - 0.5), (Math.random() - 0.5) * 2, 1.5 + Math.random(), (Math.random() - 0.5) * 2, 0.6, 'butter', 6, 0.6); } else this.finishCastle(c); }
    }
  }
  finishCastle(c) {
    const g = this.game, B = c.building; c.building = null; if (!B) return;
    const P = B.plan, done = B.i >= B.steps.length;
    if (B.p.emote === 'kneel') B.p.emote = null; // back on your feet
    let score = P.base.pts + P.towers * 9 + EXTRAS.filter((e) => P.extras[e.id]).reduce((a, e) => a + e.pts, 0) + Object.values(P.extras).filter(Boolean).length * 2;
    if (!done) score = Math.round(score * B.i / B.steps.length * 0.5);
    score = Math.min(100, score); const rank = RANKS.find(([s]) => score >= s)[1];
    c.built = { score, rank }; const d = this.data; d.castles++; const rec = score > d.castleBest; if (rec) d.castleBest = score;
    if (done) {
      g.banner(B.p, `🏰 ${rank}`, `${score} points${rec ? ' – your best yet!' : ''} · it stands until the tide comes in tonight.`);
      if (g.toys && g.toys.cheerNpcs) g.toys.cheerNpcs(c.x, c.z, 22);
      if (g.cozy) g.cozy.tick('castle');
      B.p.anim.play('celebrate', 1.5);
    }
  }
  clearCastle(c) { if (c.root) { this.game.scene.remove(c.root); c.root = null; } c.built = null; c.building = null; }
  // ================================================================= painting
  busyEasel(ea) { return Object.values(this.paint).some((P) => P.ea === ea); }
  startPaint(p, ea) {
    const g = this.game; if (this.paint[p.slot] || this.busyEasel(ea)) return;
    p.pos.set(ea.stand.x, ea.y + 0.05, ea.stand.z); p.yaw = ea.yaw; p.rig.yaw = ea.yaw + Math.PI; p.rig.pitch = 0.04;
    this.paint[p.slot] = { p, ea, phase: 'aim', t: 0, strokes: null, k: 0 };
    g.toast(p, `🎨 Taking in the view from ${ea.name}…`);
  }
  /** Called by Photo.capture right after the frame is drawn, with this player's view as a canvas. */
  captured(p, src) {
    const P = this.paint[p.slot]; if (!P) return;
    P.ea.o.visible = true; p.ch.root.visible = true;
    P.strokes = brushStrokes(src); P.phase = 'paint'; P.t = 0; P.k = 0;
    const x = P.ea.cx; x.fillStyle = '#F6EEDC'; x.fillRect(0, 0, 240, 160); P.ea.tex.needsUpdate = true;
  }
  updatePaint(dt) {
    const g = this.game;
    for (const slot of Object.keys(this.paint)) {
      const P = this.paint[slot], p = P.p; P.t += dt;
      if (p.loc !== 'world' || Math.hypot(p.pos.x - P.ea.stand.x, p.pos.z - P.ea.stand.z) > 3) { if (P.phase === 'snap') { P.ea.o.visible = true; p.ch.root.visible = true; } delete this.paint[slot]; g.toast(p, 'You leave the painting for another day.'); continue; }
      if (P.phase === 'aim') { p.rig.yaw = P.ea.yaw + Math.PI; p.rig.pitch = 0.04; if (P.t > 0.9) { P.phase = 'snap'; P.ea.o.visible = false; p.ch.root.visible = false; p.paintSnap = true; } continue; }
      if (P.phase === 'snap') { if (P.t > 3) { P.ea.o.visible = true; p.ch.root.visible = true; delete this.paint[slot]; g.toast(p, 'The light changed – try again.'); } continue; }
      if (P.phase === 'paint') {
        p.holdFor('brush', 0.3, 'palette'); p.anim.keep('paint', 0.4);
        p.yaw = P.ea.yaw;
        const want = Math.floor(P.strokes.length * Math.min(1, P.t / 7)), x = P.ea.cx;
        for (; P.k < want; P.k++) drawStroke(x, P.strokes[P.k]);
        P.ea.tex.needsUpdate = true;
        if (P.t >= 7) this.finishPaint(P);
      }
    }
  }
  finishPaint(P) {
    const g = this.game, d = this.data, p = P.p; delete this.paint[p.slot];
    const fin = document.createElement('canvas'); fin.width = 240; fin.height = 160; const fx = fin.getContext('2d'); fx.drawImage(P.ea.cv, 0, 0);
    fx.strokeStyle = 'rgba(90,70,40,0.25)'; fx.lineWidth = 6; fx.strokeRect(0, 0, 240, 160);
    fx.font = 'italic 9px serif'; fx.fillStyle = 'rgba(60,40,30,0.7)'; fx.fillText(`${p.name} · day ${g.state.day}`, 168, 154);
    const url = fin.toDataURL('image/jpeg', 0.82);
    // a free slot, or the oldest painting that isn't hanging anywhere
    const dec = g.homeDecor, hung = new Set(); for (const h of [g.state.home, ...Object.values(g.state.homes || {})]) if (h) for (const r of (h.items || [])) hung.add(r.t);
    let slot = d.paintings.findIndex((x) => !x); if (slot < 0 && d.paintings.length < CANVAS_SLOTS) slot = d.paintings.length;
    if (slot < 0) { let best = -1, day = 1e9; d.paintings.forEach((x, i) => { if (!hung.has('canvas' + i) && x.day < day) { day = x.day; best = i; } }); slot = best; }
    if (slot < 0) { g.toast(p, 'Every one of your twelve paintings is hanging up – take one down to paint another.'); return; }
    const t = 'canvas' + slot, st = dec && dec.data.stored, old = d.paintings[slot];
    if (old && st && st[t]) st[t] = 0;
    d.paintings[slot] = { url, spot: P.ea.name, day: g.state.day, by: p.name }; PICS[slot] = url;
    if (dec) dec.data.stored[t] = 1;
    g.banner(p, '🎨 A painting of ' + P.ea.name, 'It\'s in Brightwater\'s storage – hang it from the decorate menu (Wall).');
    p.anim.play('celebrate', 1.2); g.audio.sfx('discover');
    if (g.cozy) g.cozy.tick('paint');
    setTimeout(() => { const x = P.ea.cx; x.fillStyle = '#F6EEDC'; x.fillRect(0, 0, 240, 160); P.ea.tex.needsUpdate = true; }, 20000);
  }
  // ================================================================= frame + hud
  update(dt) { this.t += dt; this.updateKites(dt); this.updateCastles(dt); this.updatePaint(dt); }
  hud(p) {
    const K = this.kites[p.slot];
    if (K) {
      const zone = `<i style="left:50%;width:42%;background:rgba(120,156,101,.35)"></i>`;
      return `<div class="dn-top"><b>🪁 ${Math.round(K.h)} m</b><span>best ${Math.round(K.top)} m</span><span>${K.loops} loops</span><span>${Math.max(0, Math.ceil(FLIGHT - K.t))}s</span>${K.prompt > 0 ? '<span class="dn-streak">🌀 LOOP – press now!</span>' : K.flashT > 0 ? `<span class="dn-streak">${K.flash}</span>` : ''}</div><div class="bk-lane pt-ten">${zone}<b style="left:${(K.ten * 100).toFixed(1)}%"></b></div>`;
    }
    const P = this.paint[p.slot];
    if (P) return `<div class="dn-top"><b>🎨 ${P.ea.name}</b><span>${P.phase === 'paint' ? Math.round(Math.min(1, P.t / 7) * 100) + '%' : 'taking in the view…'}</span></div>`;
    for (const c of this.castles) if (c.building && c.building.p === p) return `<div class="dn-top"><b>🏰 Building</b><span>${c.building.i}/${c.building.steps.length}</span></div>`;
    return '';
  }
  todayRows() {
    const d = this.data, rows = [];
    rows.push({ label: d.kite ? `🪁 Fly your kite · best ${d.kiteBest} m` : `🪁 Kite stand on the beach · ${fmtMoney(KITE_PRICE)}`, sub: this.wind() > 1.2 ? 'It\'s blustery today – great kite weather!' : 'Anywhere open: beach, meadows, the hills.' });
    rows.push({ label: `🏰 Sandcastles on the beach${d.castleBest ? ` · best ${d.castleBest} pts` : ''}`, sub: 'Bring seashells, sea glass or a branch for fancier castles.' });
    rows.push({ label: `🎨 Easels at four beauty spots · ${d.paintings.filter(Boolean).length} painted`, sub: EASELS.map((e) => e.name).join(' · ') });
    return rows;
  }
}

// ------------------------------------------------------------------ painterly filter
function brushStrokes(src) {
  const W = 96, H = 64, s = document.createElement('canvas'); s.width = W; s.height = H; const x = s.getContext('2d');
  const sw = src.width, sh = src.height, ar = 1.5, cw = Math.min(sw, sh * ar), ch = cw / ar;
  x.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, W, H);
  const px = x.getImageData(0, 0, W, H).data, at = (u, v) => { const i = (Math.min(H - 1, Math.max(0, v | 0)) * W + Math.min(W - 1, Math.max(0, u | 0))) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  const tone = ([r, g, b]) => { const q = (c) => Math.round(c / 18) * 18; const l = (r + g + b) / 3; return `rgb(${clamp(q(r * 1.04 + (r - l) * 0.25 + 6), 0, 255)},${clamp(q(g * 1.02 + (g - l) * 0.25 + 2), 0, 255)},${clamp(q(b * 0.96 + (b - l) * 0.25), 0, 255)})`; };
  const out = [];
  for (const [n, sz, al] of [[260, 16, 0.9], [900, 8, 0.85], [1500, 4, 0.8]]) for (let i = 0; i < n; i++) {
    const u = Math.random() * W, v = Math.random() * H, c = at(u, v), c2 = at(u + 1.5, v), dir = Math.atan2(c2[1] - c[1], 1) * 0.4 + (Math.random() - 0.5) * 0.9;
    out.push({ x: u / W * 240, y: v / H * 160, w: sz * (0.8 + Math.random() * 0.6), h: sz * 0.42, a: dir, c: tone(c), al });
  }
  return out;
}
function drawStroke(x, s) { x.save(); x.globalAlpha = s.al; x.fillStyle = s.c; x.translate(s.x, s.y); x.rotate(s.a); x.beginPath(); x.ellipse(0, 0, s.w / 2, s.h / 2, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
