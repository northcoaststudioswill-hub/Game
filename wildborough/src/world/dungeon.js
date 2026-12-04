// The Hollow Engine – the vertical slice's ancient dungeon – and the hidden Burrowling Grotto.
// Rooms are data-light procedural chambers placed far from the map (like interiors), each with
// a mechanism that works solo but is faster and more fun with two:
//   1 Pylon Hall      – wake three pylons with the Resonance Tuner
//   2 Weight Hall     – hold two pressure plates (partner, or push the rune block onto one)
//   3 Light Bridge    – feed glowmoss to two braziers to solidify a light bridge over the chasm
//   4 Heart Chamber   – calm two sentinels (tuner pulse stuns, wrench/pulse disables), claim the Heart Lens
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, bakeStatic } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { createTree } from '../gen/nature.js';
import { dist, clamp, damp } from '../core/util.js';

const O = { dungeon: [1400, 0], grotto: [1600, 0] };
const W = 9; // half-width of the chambers
const ROOMS = [ // z ranges (north = −z)
  { id: 'entry', z0: 6, z1: -6, name: 'Antechamber' },
  { id: 'pylons', z0: -6, z1: -22, name: 'Pylon Hall' },
  { id: 'plates', z0: -22, z1: -38, name: 'Weight Hall' },
  { id: 'bridge', z0: -38, z1: -58, name: 'Chasm of Light' },
  { id: 'heart', z0: -58, z1: -76, name: 'Heart Chamber' },
];
const LIT = () => M('emissive', '#9FF3E4', 'dlit');
const DIM = () => M('stone', 'slate');
export class Dungeon {
  constructor(game) {
    this.game = game; this.doors = []; this.sentinels = []; this.pylons = []; this.braziers = []; this.plates = [];
    this.build(); this.buildGrotto();
    game.interactions.add({ id: 'install_lens', loc: 'workshop', pos: () => game.interiors.get('workshop').spot('forge'), r: 2.6, prio: 2,
      label: (p) => (p.hasItem('heart_lens') && !game.state.flags.lens ? 'Install the Heart Lens' : null), act: (p) => game.story.installLens(p) });
  }
  get D() { const st = this.game.state; return st.dungeon || (st.dungeon = { pylons: [0, 0, 0], door: [false, false, false, false], braziers: [false, false], sentinels: [3, 3], lens: false, block: [-5, -30], visited: {} }); }
  baseGround(loc) { return loc === 'dungeon' ? -24 : 0; }
  ox(loc) { return O[loc][0]; }
  // ------------------------------------------------------------------ construction
  build() {
    const g = this.game, [ox, oz] = O.dungeon, col = g.world.col;
    const root = this.root = group(g.scene, { p: [ox, 0, oz], name: 'dungeon' });
    const st = group(root);
    const add = (c) => col.add({ ...c, x: c.x + ox, z: c.z + oz, loc: 'dungeon' });
    const wallM = M('stone', '#5B5C70'), trimM = M('stone', 'clay'), floorM = M('stone', '#6E6A78'), runeM = glowM('glow', 'ancient');
    const H = 7;
    for (const r of ROOMS) {
      const len = r.z0 - r.z1, cz = (r.z0 + r.z1) / 2;
      // floor (the chasm room is split)
      const floors = r.id === 'bridge' ? [[r.z0, -44], [-52, r.z1]] : [[r.z0, r.z1]];
      for (const [a, b] of floors) {
        part(st, roundedBox(W * 2, 1, a - b, 0.1), floorM, { p: [0, -0.5, (a + b) / 2] });
        add({ type: 'box', x: 0, z: (a + b) / 2, hx: W, hz: (a - b) / 2, y0: -2, y1: 0, walkable: true, noCam: true });
        for (let x = -W + 2; x < W; x += 4) part(st, roundedBox(0.08, 0.02, a - b - 0.4, 0.01), runeM, { p: [x, 0.01, (a + b) / 2], cast: false });
      }
      for (const s of [-1, 1]) {
        part(st, roundedBox(1, H, len, 0.15), wallM, { p: [s * (W + 0.5), H / 2, cz] });
        add({ type: 'box', x: s * (W + 0.5), z: cz, hx: 0.5, hz: len / 2, y0: -30, y1: H });
        for (let z = r.z0 - 3; z > r.z1 + 1; z -= 6) { part(st, roundedBox(0.4, H, 0.8, 0.1), trimM, { p: [s * W, H / 2, z] }); part(st, sphere(0.25, 10, 8), runeM, { p: [s * (W - 0.3), 3.5, z], cast: false }); }
      }
      part(st, roundedBox(W * 2 + 2, 0.6, len, 0.1), wallM, { p: [0, H + 0.3, cz] });
    }
    // end walls + partition walls with door openings
    const partition = (z, i) => {
      for (const s of [-1, 1]) { part(st, roundedBox(W - 1.6, H, 1, 0.12), wallM, { p: [s * (W / 2 + 0.8), H / 2, z] }); add({ type: 'box', x: s * (W / 2 + 0.8), z, hx: W / 2 - 0.8, hz: 0.5, y0: -30, y1: H }); }
      part(st, roundedBox(3.2, H - 4, 1, 0.12), wallM, { p: [0, 4 + (H - 4) / 2, z] });
      part(st, roundedBox(3.6, 0.4, 1.2, 0.1), trimM, { p: [0, 4, z] });
      if (i >= 0) {
        const door = group(root, { p: [0, 0, z] });
        part(door, roundedBox(3.2, 4, 0.6, 0.12), M('stone', 'midnight'));
        door.children[0].position.y = 2;
        part(door, torus(0.8, 0.08, 8, 24), runeM, { p: [0, 2.2, 0.32] });
        const c = add({ type: 'box', x: 0, z, hx: 1.6, hz: 0.5, y0: -30, y1: 4.2 });
        this.doors[i] = { m: door, c, open: false };
      }
    };
    partition(6, -1); partition(-6, 0); partition(-22, 1); partition(-38, 2); partition(-58, 3); partition(-76, -1);
    // close the entry/exit doorways (entry: stairs up; end: wall)
    part(st, roundedBox(3.2, 4, 1, 0.1), wallM, { p: [0, 2, -76] }); add({ type: 'box', x: 0, z: -76, hx: 1.6, hz: 0.5, y0: -30, y1: 4 });
    part(st, roundedBox(3.2, 4, 1, 0.1), wallM, { p: [0, 2, 6] }); add({ type: 'box', x: 0, z: 6, hx: 1.6, hz: 0.5, y0: -30, y1: 4 });
    // entry stairs (decor) + exit
    for (let i = 0; i < 5; i++) part(st, roundedBox(3, 0.4, 0.8, 0.06), trimM, { p: [0, 0.2 + i * 0.4, 5.1 - i * 0.01 - 0] , s: [1, 1, 1] });
    g.interactions.add({ id: 'dg_exit', loc: 'dungeon', pos: { x: ox, y: 0, z: oz + 4.2 }, r: 2.4, label: () => 'Climb back to the surface', act: (p) => this.exit(p) });
    // glowmoss patch in the antechamber (so the light puzzle is never a dead end)
    for (let i = 0; i < 5; i++) part(st, sphere(0.3 + (i % 2) * 0.1, 10, 8), glowM('#9FD88A', 'gmoss'), { p: [-6 + i * 0.5, 0.15, -3 + (i % 3) * 0.4], s: [1, 0.45, 1], cast: false });
    g.interactions.add({ id: 'dg_moss', loc: 'dungeon', pos: { x: ox - 5, y: 0, z: oz - 2.6 }, r: 2.2, label: (p) => (this.D.mossDay === g.state.day ? null : 'Gather glowmoss'), act: (p) => { this.D.mossDay = g.state.day; p.give('glowmoss', 2); p.anim.play('interact', 0.8); g.toast(p, '+2 Glowmoss. It glows brighter down here.'); } });
    part(st, createTablet(), M('stone', 'slate'), { p: [5.5, 0, -4], r: [0, -0.5, 0] });
    g.interactions.add({ id: 'dg_tablet', loc: 'dungeon', pos: { x: ox + 5, y: 0, z: oz - 3.5 }, r: 2.4, label: () => 'Read the wall inscription', act: (p) => g.dialogue.say(p, 'Inscription', ['THREE VOICES WAKE THE HALL.', 'TWO WEIGHTS HOLD THE WAY.', 'LIGHT FEEDS ON LIVING GLOW.', 'THE HEART SLEEPS BEHIND ITS WATCHERS.']) });
    // ---- room 1: pylons
    [[-5, -12], [5, -12], [0, -18]].forEach(([x, z], i) => {
      const py = createProp('pylon', {}); py.position.set(x, 0, z); root.add(py);
      add({ type: 'circle', x, z, r: 0.8, y0: -1, y1: 2.8 });
      this.pylons.push({ m: py, head: py.getObjectByName('head'), x: x + ox, z: z + oz, i });
    });
    // ---- room 2: plates + block
    [[-4.5, -32], [4.5, -32]].forEach(([x, z], i) => { const pl = createProp('plate', {}); pl.position.set(x, 0, z); root.add(pl); this.plates.push({ m: pl, top: pl.getObjectByName('top'), x: x + ox, z: z + oz, down: false }); });
    this.block = { m: createProp('block', { color: 'lilac' }) }; root.add(this.block.m);
    this.block.c = col.add({ type: 'box', x: 0, z: 0, hx: 0.75, hz: 0.75, y0: -1, y1: 1.4, walkable: true, loc: 'dungeon' });
    g.interactions.add({ id: 'dg_block', loc: 'dungeon', pos: () => ({ x: this.block.x, y: 0, z: this.block.z }), r: 2.2, label: () => 'Push the rune block', act: (p) => this.push(p) });
    // ---- room 3: chasm + light bridge + braziers
    part(st, roundedBox(W * 2, 0.5, 8, 0.1), M('emissive', '#2A2350', 'abyss'), { p: [0, -14, -48], cast: false });
    for (const s of [-1, 1]) { part(st, roundedBox(W * 2, 12, 0.5, 0.1), wallM, { p: [0, -6, s < 0 ? -44 : -52] }); }
    this.bridge = { m: part(root, roundedBox(3, 0.3, 8.4, 0.12), glowM('glow', 'bridge'), { p: [0, -0.15, -48], cast: false }) };
    this.bridge.c = add({ type: 'box', x: 0, z: -48, hx: 1.5, hz: 4.2, y0: -2, y1: 0, walkable: true, noCam: true });
    [[-6, -41], [6, -41]].forEach(([x, z], i) => {
      const b = group(root, { p: [x, 0, z] });
      part(b, cyl(0.35, 0.5, 1.2, 12), M('stone', 'clay'), { p: [0, 0.6, 0] }); part(b, cyl(0.7, 0.4, 0.4, 16), M('brass'), { p: [0, 1.35, 0] });
      const flame = part(b, sphere(0.45, 12, 10), M('emissive', '#9FF3E4', 'flame'), { p: [0, 1.75, 0], s: [1, 1.4, 1], cast: false });
      add({ type: 'circle', x, z, r: 0.6, y0: -1, y1: 1.6 });
      this.braziers.push({ m: b, flame, x: x + ox, z: z + oz, i });
      g.interactions.add({ id: 'dg_braz' + i, loc: 'dungeon', pos: { x: x + ox, y: 0, z: z + oz + 0.8 }, r: 2.2, label: (p) => (this.D.braziers[i] ? null : p.hasItem('glowmoss') ? 'Feed glowmoss to the brazier' : 'Cold brazier – it wants something that glows'), act: (p) => this.feed(p, i) });
    });
    // ---- room 4: sentinels + heart lens
    [[-4, -66], [4, -66]].forEach(([x, z], i) => {
      const s = createProp('sentinel', {}); s.position.set(x, 1.4, z); root.add(s);
      this.sentinels.push({ m: s, i, home: new THREE.Vector3(x + ox, 1.4, z + oz), pos: new THREE.Vector3(x + ox, 1.4, z + oz), stun: 0, cool: 0 });
    });
    part(st, cyl(1.2, 1.5, 1.2, 20), M('stone', 'midnight'), { p: [0, 0.6, -72] }); add({ type: 'circle', x: 0, z: -72, r: 1.4, y0: -1, y1: 1.2, walkable: true });
    for (let i = 0; i < 3; i++) part(st, torus(1.6 + i * 0.35, 0.05, 6, 36), runeM, { p: [0, 0.05, -72], r: [Math.PI / 2, 0, 0], cast: false });
    this.lens = createProp('heartLens', {}); this.lens.position.set(0, 2.2, -72); root.add(this.lens);
    this.shield = part(root, sphere(1.1, 24, 16), M('glass', '#C9A7FF', 'shield'), { p: [0, 2.2, -72], cast: false });
    g.interactions.add({ id: 'dg_lens', loc: 'dungeon', pos: { x: ox, y: 1.2, z: oz - 70.4 }, r: 2.6, prio: 2, label: () => (this.D.lens ? null : this.sentinelsDown() ? 'Take the Heart Lens' : 'A shield guards the lens – calm the sentinels'), act: (p) => this.takeLens(p) });
    bakeStatic(st);
  }
  buildGrotto() {
    const g = this.game, [ox, oz] = O.grotto, col = g.world.col;
    const root = group(g.scene, { p: [ox, 0, oz], name: 'grotto' });
    const st = group(root), add = (c) => col.add({ ...c, x: c.x + ox, z: c.z + oz, loc: 'grotto' });
    part(st, cyl(9, 9, 1, 28), M('stone', '#7A6A55'), { p: [0, -0.5, 0] });
    add({ type: 'circle', x: 0, z: 0, r: 9, y0: -2, y1: 0, walkable: true, noCam: true });
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2, r = 9.5;
      part(st, sphere(2.2 + (i % 3) * 0.4, 12, 10), M('stone', i % 2 ? '#6B5D4C' : '#7E6F5B'), { p: [Math.cos(a) * r, 1.5 + (i % 2), Math.sin(a) * r], s: [1, 1.8, 1] });
      add({ type: 'circle', x: Math.cos(a) * (r + 0.5), z: Math.sin(a) * (r + 0.5), r: 2.2, y0: -2, y1: 8 });
    }
    part(st, sphere(10.5, 24, 12, ), M('stone', '#4B4038'), { p: [0, 3, 0], s: [1, 0.6, 1] }).material = M('stone', '#4B4038');
    st.children[st.children.length - 1].material.side = THREE.DoubleSide;
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 3 + (i % 4) * 1.4; part(st, sphere(0.35, 10, 8), glowM('#9FD88A', 'gmoss'), { p: [Math.cos(a) * r, 0.1, Math.sin(a) * r], s: [1, 0.4, 1], cast: false }); }
    // roots hanging
    for (let i = 0; i < 6; i++) part(st, cyl(0.08, 0.04, 3, 6), M('wood', 'clay'), { p: [Math.cos(i) * 4, 4, Math.sin(i) * 4], r: [0.2, 0, 0.1 * i] });
    const mural = createProp('mural', {}); mural.position.set(0, 0, -7.2); root.add(mural);
    add({ type: 'box', x: 0, z: -7.4, hx: 2.2, hz: 0.4, y0: -1, y1: 3.2 });
    const chest = createProp('chest', { color: 'teal' }); chest.position.set(5, 0, -3); chest.rotation.y = -1; root.add(chest); this.chest = chest;
    add({ type: 'box', x: 5, z: -3, hx: 0.7, hz: 0.5, rot: -1, y0: -1, y1: 0.8 });
    g.interactions.add({ id: 'gr_mural', loc: 'grotto', pos: { x: ox, y: 0, z: oz - 6 }, r: 2.6, label: () => (g.state.clues.mural ? 'Study the mural again' : 'Study the mural'), act: (p) => { p.anim.play('lens', 1.4); if (!g.state.discovered.mural) { g.state.discovered.mural = { by: p.slot, day: g.state.day }; } g.story.clue('mural', p); } });
    g.interactions.add({ id: 'gr_chest', loc: 'grotto', pos: { x: ox + 4.4, y: 0, z: oz - 2.4 }, r: 2.2, label: () => (g.state.flags.grottoChest ? null : 'Open the old chest'), act: (p) => { g.state.flags.grottoChest = true; p.give('alloy', 2); p.give('glowmoss', 3); g.toast(p, '+2 Ancient Alloy, +3 Glowmoss', 'big'); const lid = chest.getObjectByName('lid'); if (lid) lid.rotation.x = -1.2; } });
    g.interactions.add({ id: 'gr_exit', loc: 'grotto', pos: { x: ox, y: 0, z: oz + 6 }, r: 2.4, label: () => 'Climb out', act: (p) => this.exit(p) });
    const light = part(st, sphere(0.6, 12, 10), glowM('butter', 'grottoSun'), { p: [0, 6.5, 6], cast: false });
    bakeStatic(st);
  }
  // ------------------------------------------------------------------ flow
  load() {
    const D = this.D;
    D.door.forEach((o, i) => o && this.setDoor(i, true, true));
    D.pylons.forEach((o, i) => o && this.lightPylon(i, true));
    D.braziers.forEach((o, i) => o && this.lightBrazier(i, true));
    this.placeBlock(D.block[0], D.block[1]);
    D.sentinels.forEach((hp, i) => hp <= 0 && this.disable(this.sentinels[i], true));
    if (D.lens) { this.lens.visible = false; this.shield.visible = false; }
    this.updateBridge();
  }
  enter(p, id) {
    const g = this.game;
    if (p.carry) p.dropCarry();
    p.outside = { x: p.pos.x, z: p.pos.z };
    const [ox, oz] = O[id];
    p.teleport(ox, id === 'dungeon' ? 0 : 0, oz + (id === 'dungeon' ? 3 : 5), id, Math.PI);
    p.checkpoint = [ox, 0.3, oz + 3, id];
    g.audio.sfx('rumble', p.pos);
    g.toast(p, id === 'dungeon' ? 'The Hollow Engine' : 'Burrowling Grotto', 'big');
    if (id === 'dungeon' && !this.D.visited.entry) { this.D.visited.entry = true; g.banner(p, 'The Hollow Engine', 'Something vast breathes in the dark.'); g.share(p, `${p.name} entered the Hollow Engine.`); }
    g.bus.emit('enter', { p, id });
  }
  exit(p) {
    const g = this.game, loc = p.loc;
    const [x, z] = loc === 'grotto' ? [176, -36] : [-132, -190];
    p.teleport(x, g.world.height(x, z) + 0.3, z, 'world', loc === 'grotto' ? 0 : 0);
    p.checkpoint = [x, g.world.height(x, z) + 0.5, z, 'world'];
  }
  roomAt(p) { const z = p.pos.z - O.dungeon[1]; return ROOMS.find((r) => z <= r.z0 && z > r.z1); }
  // ------------------------------------------------------------------ mechanisms
  setDoor(i, open, silent) {
    const d = this.doors[i]; if (!d || d.open === open) return;
    d.open = open; this.D.door[i] = open; d.c.enabled = !open;
    if (silent) d.m.position.y = open ? -4.2 : 0; else d.anim = { to: open ? -4.2 : 0 };
    if (!silent) { this.game.audio.sfx('rumble'); this.game.input.rumble && this.game.players.forEach((q) => q && q.loc === 'dungeon' && this.game.input.rumble(q.source, 0.5, 400)); }
  }
  lightPylon(i, silent) {
    const py = this.pylons[i]; this.D.pylons[i] = 1;
    py.head.traverse((o) => { if (o.isMesh && o.material !== M('brass')) o.material = LIT(); });
    if (!silent) { this.game.audio.sfx('chime'); const n = this.D.pylons.filter(Boolean).length; this.game.toast(null, `Pylon awakened (${n}/3)`); if (n === 3) { this.setDoor(1, true); this.game.toast(null, 'The Pylon Hall\'s far door grinds open.', 'big'); } }
  }
  pulse(p) {
    if (p.loc !== 'dungeon') return false;
    let did = false;
    for (const py of this.pylons) if (!this.D.pylons[py.i] && dist(p.pos.x, p.pos.z, py.x, py.z) < 7) { this.lightPylon(py.i); did = true; }
    for (const s of this.sentinels) if (s.hp !== 0 && this.D.sentinels[s.i] > 0 && s.pos.distanceTo(p.pos) < 10) { if (s.stun > 0) this.damage(s, p); s.stun = 4; did = true; }
    if (!did && this.roomAt(p)?.id === 'entry' && !this.D.door[0]) { this.setDoor(0, true); this.game.toast(p, 'The antechamber door answers the tuner.'); did = true; }
    return did;
  }
  hit(p, fx, fz) {
    if (p.loc !== 'dungeon') return false;
    for (const s of this.sentinels) {
      if (this.D.sentinels[s.i] <= 0) continue;
      if (Math.hypot(s.pos.x - fx, s.pos.z - fz) < 1.8) {
        this.game.audio.sfx('bonk', s.pos);
        if (s.stun > 0) this.damage(s, p); else { this.game.toast(p, 'Clang! The sentinel shrugs it off – stun it with a tuner pulse first.'); s.pos.x += Math.sin(p.yaw) * 1.2; s.pos.z += Math.cos(p.yaw) * 1.2; }
        return true;
      }
    }
    return false;
  }
  damage(s, p) {
    this.D.sentinels[s.i]--; this.game.input.rumble(p.source, 0.5, 150);
    if (this.D.sentinels[s.i] <= 0) { this.disable(s); this.game.toast(null, this.sentinelsDown() ? 'Both sentinels sleep. The shield fades.' : 'A sentinel powers down.', 'big'); if (this.sentinelsDown()) { this.shield.visible = false; this.game.audio.sfx('chime'); } }
    else this.game.toast(p, 'The sentinel flickers!');
  }
  disable(s, silent) { s.off = true; s.pos.y = 0.45; s.m.position.y = 0.45; this.D.sentinels[s.i] = 0; if (this.sentinelsDown()) this.shield.visible = false; }
  sentinelsDown() { return this.D.sentinels.every((h) => h <= 0); }
  scan(p) {
    if (p.loc === 'grotto') return 'The mural’s rings match the tablet’s.';
    const r = this.roomAt(p); if (!r) return null;
    return { entry: 'Resonant cavity ahead – a tuner pulse should open it.', pylons: 'Three dormant pylons. Pulse each one up close.', plates: 'Pressure sensors under both plates. Weight on both opens the way.', bridge: 'A collapsed light bridge. Energy source: the two braziers.', heart: 'Two guardians powered by the lens. Stun, then strike.' }[r.id];
  }
  placeBlock(x, z) { const [ox, oz] = O.dungeon; this.block.x = x + ox; this.block.z = z + oz; this.block.m.position.set(x, 0, z); this.block.c.x = x + ox; this.block.c.z = z + oz; this.game.world.col.remove(this.block.c); this.game.world.col.add(this.block.c); this.D.block = [x, z]; }
  push(p) {
    const dx = this.block.x - p.pos.x, dz = this.block.z - p.pos.z;
    let sx = 0, sz = 0; if (Math.abs(dx) > Math.abs(dz)) sx = Math.sign(dx) * 1.5; else sz = Math.sign(dz) * 1.5;
    const [ox, oz] = O.dungeon;
    const nx = clamp(this.block.x - ox + sx, -W + 1.2, W - 1.2), nz = clamp(this.block.z - oz + sz, -36.8, -23.2);
    // snap onto a plate when close
    let tx = nx, tz = nz; for (const pl of this.plates) if (Math.hypot(pl.x - ox - nx, pl.z - oz - nz) < 1.2) { tx = pl.x - ox; tz = pl.z - oz; }
    this.blockAnim = { fx: this.block.x - ox, fz: this.block.z - oz, tx, tz, t: 0 };
    p.anim.play('carry', 0.6); this.game.audio.sfx('scrape', p.pos);
  }
  feed(p, i) {
    if (this.D.braziers[i]) return;
    if (!p.hasItem('glowmoss')) { this.game.toast(p, 'You need Glowmoss – there\'s a patch in the antechamber, or grow it in your Glow Garden.'); return; }
    p.give('glowmoss', -1); this.lightBrazier(i);
  }
  lightBrazier(i, silent) {
    this.D.braziers[i] = true; const b = this.braziers[i]; b.flame.material = M('emissive', '#9FF3E4', 'flameLit'); b.lit = true;
    if (!silent) { this.game.audio.sfx('whoosh'); this.updateBridge(true); }
  }
  updateBridge(announce) {
    const on = this.D.braziers.every(Boolean);
    this.bridge.c.enabled = on; this.bridge.m.visible = on;
    if (on && announce) { this.game.toast(null, 'Light pours from both braziers – the bridge solidifies!', 'big'); this.setDoor(3, true); }
  }
  takeLens(p) {
    const g = this.game;
    if (this.D.lens) return;
    if (!this.sentinelsDown()) { g.toast(p, 'The shield hums. The sentinels are still awake.'); return; }
    this.D.lens = true; this.lens.visible = false; p.give('heart_lens'); p.anim.play('celebrate', 2);
    g.banner(null, 'The Heart Lens', `${p.name} lifted the Heart Lens. The Hollow Engine sighs, and goes quiet. Bring it home.`);
    g.share(p, `${p.name} claimed the Heart Lens.`); g.audio.sfx('fanfare'); g.state.stats.dungeon = 1;
    for (const q of g.players) if (q) { q.rec.journal.unshift({ day: g.state.day, text: 'The Heart Lens was recovered from the Hollow Engine.' }); q.rec.xp.explorer += 10; }
  }
  // ------------------------------------------------------------------ per-frame
  update(dt) {
    const g = this.game, inside = g.players.filter((p) => p && p.loc === 'dungeon');
    for (const d of this.doors) if (d && d.anim) { d.m.position.y = damp(d.m.position.y, d.anim.to, 2.5, dt); if (Math.abs(d.m.position.y - d.anim.to) < 0.01) d.anim = null; }
    if (this.blockAnim) {
      const a = this.blockAnim; a.t = Math.min(1, a.t + dt * 2.2); const k = a.t * a.t * (3 - 2 * a.t);
      this.placeBlock(a.fx + (a.tx - a.fx) * k, a.fz + (a.tz - a.fz) * k);
      if (a.t >= 1) this.blockAnim = null;
    }
    if (!inside.length) return;
    // checkpoints per room
    for (const p of inside) { const r = this.roomAt(p); if (r && p.grounded) { const [ox, oz] = O.dungeon; if (r.id !== 'bridge' || p.pos.z - oz > -44) p.checkpoint = [ox, 0.3, oz + r.z0 - 2.5, 'dungeon']; if (!this.D.visited[r.id]) { this.D.visited[r.id] = true; g.toast(p, r.name, 'big'); } } }
    // plates
    let both = true;
    for (const pl of this.plates) {
      const down = inside.some((p) => Math.hypot(p.pos.x - pl.x, p.pos.z - pl.z) < 1.0 && p.pos.y < 0.6) || Math.hypot(this.block.x - pl.x, this.block.z - pl.z) < 0.6;
      if (down !== pl.down) { pl.down = down; g.audio.sfx(down ? 'click' : 'tick'); }
      pl.top.position.y = damp(pl.top.position.y, down ? 0.16 : 0.24, 10, dt);
      pl.top.material = down ? LIT() : glowM('glow', 'ancient');
      both = both && down;
    }
    if (both && !this.D.door[2]) { this.setDoor(2, true); g.toast(null, 'Both plates hold – the Weight Hall door rises.', 'big'); }
    // pylons idle spin
    for (const py of this.pylons) if (this.D.pylons[py.i]) py.head.rotation.y += dt * 0.6;
    // braziers flicker
    for (const b of this.braziers) b.flame.scale.set(1, b.lit ? 1.4 + Math.sin(g.time * 9 + b.i) * 0.15 : 0.3, 1);
    // lens bob
    this.lens.rotation.y += dt * 0.8; this.lens.position.y = 2.2 + Math.sin(g.time * 1.5) * 0.1;
    // sentinels
    for (const s of this.sentinels) {
      if (s.off || this.D.sentinels[s.i] <= 0) { s.m.position.copy(s.pos).sub(this.root.position); continue; }
      s.stun -= dt; s.cool -= dt;
      const tgt = inside.filter((p) => p.mode !== 'ko' && p.pos.z - O.dungeon[1] < -58).sort((a, b) => a.pos.distanceTo(s.pos) - b.pos.distanceTo(s.pos))[0];
      if (s.stun > 0) { s.pos.y = damp(s.pos.y, 0.7, 4, dt); s.m.rotation.z = Math.sin(g.time * 20) * 0.1; }
      else if (tgt) {
        const dx = tgt.pos.x - s.pos.x, dz = tgt.pos.z - s.pos.z, d = Math.hypot(dx, dz);
        const sp = 2.2; if (d > 0.9) { s.pos.x += dx / d * sp * dt; s.pos.z += dz / d * sp * dt; }
        s.pos.y = damp(s.pos.y, 1.4 + Math.sin(g.time * 3 + s.i) * 0.2, 3, dt);
        if (d < 1.2 && s.cool < 0) { s.cool = 1.5; tgt.hurt(1, s.pos); }
        s.m.rotation.y = Math.atan2(dx, dz);
      } else { s.pos.lerp(s.home, Math.min(1, dt)); }
      s.m.position.copy(s.pos).sub(this.root.position);
      const core = s.m.getObjectByName('core'); if (core) core.rotation.y += dt * (s.stun > 0 ? 0.5 : 4);
    }
  }
}
function createTablet() { return roundedBox(1.6, 2.4, 0.4, 0.15).clone().translate(0, 1.2, 0); }
