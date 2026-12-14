// Chapter 2 – The Singing Spires. After the island obelisk, Ilse reads three notes: three dormant spires around the valley.
// Echo Spire (meadow): repeat the spire's chime sequence on four stones.
// Tide Spire (south beach): carry three song crystals back to its sockets.
// Wind Spire (north cliffs): light three braziers before the spire's breath runs out.
// When all three sing, the Aerie appears above the valley: ride the updraft with a glider and meet the Elder Driftwing,
// who teaches the Windsong – updrafts at every woken waypost, and a steadier, faster glider.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, cyl, sphere, torus, lathe, roundedBox } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { createTree, createRock, createShrub } from '../gen/nature.js';
import { createCreature } from '../gen/creature.js';
import { WAYPOSTS } from './wayposts.js';
import { dist } from '../core/util.js';
import { groundUnder } from '../world/world.js';

export const SPIRES = {
  echo: { name: 'Echo Spire', where: 'in the western meadow', x: -116, z: -6, color: 'teal' },
  tide: { name: 'Tide Spire', where: 'on the south beach', x: -30, z: 100, color: 'lagoon' },
  wind: { name: 'Wind Spire', where: 'on the north cliffs', x: -20, z: -140, color: 'lilac' },
};
export const AERIE = { x: -40, z: -60, y: 52, r: 13 };
const UPDRAFT = { x: -40, z: -42, r: 2.8 };
const STONES = [['teal', 523.3], ['coral', 587.3], ['mustard', 659.3], ['lilac', 784]];
const CRYSTALS = [[-14, 106], [-52, 104], [-26, 84]];
const BRAZIERS = [[-6, -128], [-34, -128], [-22, -158]];
const WIND_TIME = 45;
const beamMat = () => new THREE.MeshBasicMaterial({ color: '#BFF6EA', transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });

export class Chapter2 {
  constructor(game) {
    this.game = game; this.timers = []; this.spires = {}; this.t = 0;
    this.echo = { seq: [], heard: false, idx: 0, busy: false };
    this.wind = { until: 0, lit: [false, false, false] };
    const H = game.world.height;
    // ---- spires
    for (const [id, s] of Object.entries(SPIRES)) {
      const y = H(s.x, s.z), g = group(game.scene, { p: [s.x, y - 0.1, s.z] });
      part(g, roundedBox(3, 0.6, 3, 0.2), M('stone', 'stone'), { p: [0, 0.3, 0] });
      part(g, lathe([[1.0, 0], [0.8, 2], [0.55, 6], [0.35, 8.5], [0.001, 9]], 8, 'spire'), M('stone', 'midnight'), { p: [0, 0.6, 0] });
      for (const ry of [2.2, 4.6, 7]) part(g, torus(0.95 - ry * 0.07, 0.07, 8, 28), M('brass'), { p: [0, ry, 0], r: [Math.PI / 2, 0, 0] });
      const off = M('ceramic', s.color), on = glowM('glow', 'spire');
      const gem = part(g, lathe([[0.001, 0], [0.55, 0.7], [0.001, 2.0]], 6, 'spiregem'), off, { p: [0, 9.4, 0] });
      const beam = part(g, cyl(0.35, 0.35, 140, 12, true), beamMat(), { p: [0, 80, 0] }); beam.visible = false; beam.castShadow = false;
      game.world.col.add({ type: 'circle', x: s.x, z: s.z, r: 1.4, y0: y - 1, y1: y + 9 });
      this.spires[id] = { g, gem, beam, off, on, y };
      game.interactions.add({ id: 'spire_' + id, pos: { x: s.x, y: y + 1.5, z: s.z }, r: 3.4, prio: 0.9, label: (p) => this.spireLabel(id, p), act: (p) => this.spireAct(id, p) });
    }
    // ---- echo stones
    const E = SPIRES.echo; this.stones = [];
    STONES.forEach(([col, f], i) => {
      const a = i * Math.PI / 2 + 0.4, x = E.x + Math.cos(a) * 6, z = E.z + Math.sin(a) * 6, y = H(x, z);
      const g = group(game.scene, { p: [x, y, z] });
      part(g, roundedBox(1.1, 1.0, 1.1, 0.25), M('stone', 'stone'), { p: [0, 0.5, 0] });
      const off = M('enamel', col), on = glowM(col, 'chime' + i);
      const cap = part(g, cyl(0.42, 0.46, 0.18, 18), off, { p: [0, 1.08, 0] });
      game.world.col.add({ type: 'circle', x, z, r: 0.7, y0: y - 1, y1: y + 1.1 });
      this.stones.push({ cap, off, on, f, flashT: 0 });
      game.interactions.add({ id: 'chime' + i, pos: { x, y: y + 1, z }, r: 2.1, label: () => (this.active('echo') ? `Strike the ${col} chime stone` : null), act: (p) => this.strike(p, i) });
    });
    // ---- tide crystals
    this.crystals = CRYSTALS.map(([x, z], i) => {
      const m = createProp('songCrystal'); game.scene.add(m);
      const c = { i, x, z, m, carried: null, placed: false };
      this.placeCrystal(c, x, z);
      game.interactions.add({ id: 'crystal' + i, pos: () => (c.carried || c.placed || !this.active('tide') ? null : { x: c.x, y: H(c.x, c.z) + 0.5, z: c.z }), r: 2.2, prio: 0.9,
        label: (p) => (p.carry ? null : 'Pick up the song crystal'), act: (p) => this.pickCrystal(p, c) });
      return c;
    });
    const T = SPIRES.tide;
    this.sockets = [0, 1, 2].map((k) => { const a = k * Math.PI * 2 / 3, m = createProp('songCrystal'); m.position.set(T.x + Math.cos(a) * 1.15, this.spires.tide.y + 0.7, T.z + Math.sin(a) * 1.15); m.visible = false; game.scene.add(m); return m; });
    game.interactions.add({ id: 'tide_socket', pos: { x: T.x, y: this.spires.tide.y + 1, z: T.z }, r: 3.6, prio: 1.2, acceptsCarry: true,
      label: (p) => (p.carry && p.carry.crystal !== undefined ? `Set the song crystal (${this.placedCount() + 1}/3)` : null), act: (p) => this.socket(p) });
    // ---- wind braziers
    this.braziers = BRAZIERS.map(([x, z], i) => {
      const y = groundUnder(H, x, z, 0.45), g = group(game.scene, { p: [x, y, z] }); // its foot rests on the slope
      part(g, lathe([[0.5, 0], [0.3, 0.2], [0.2, 0.9], [0.55, 1.2], [0.6, 1.35], [0.001, 1.3]], 14, 'brazier'), M('brass'));
      const fire = group(g, { p: [0, 1.45, 0] }); part(fire, sphere(0.32, 12, 8), glowM('ember', 'flame'), { s: [1, 1.6, 1] }); part(fire, sphere(0.18, 10, 8), glowM('butter', 'flamecore'), { p: [0, 0.15, 0], s: [1, 1.5, 1] }); fire.visible = false;
      game.world.col.add({ type: 'circle', x, z, r: 0.6, y0: y - 1, y1: y + 1.4 });
      game.interactions.add({ id: 'brazier' + i, pos: { x, y: y + 1, z }, r: 2.4, prio: 0.9, label: () => (this.windRunning() && !this.wind.lit[i] ? 'Light the brazier' : null), act: (p) => this.light(p, i) });
      return { g, fire, x, z };
    });
    this.buildAerie();
  }
  get st() { return this.game.state; }
  get C() { const st = this.game.state; return st.ch2 || (st.ch2 = { spires: {} }); }
  awake(id) { return !!this.C.spires[id]; }
  active(id) { return this.st.story >= 7 && !this.awake(id); }
  later(t, fn) { this.timers.push({ t, fn }); }
  load() {
    for (const id of Object.keys(SPIRES)) this.showSpire(id);
    for (const c of this.crystals) if (this.awake('tide')) { c.placed = true; c.m.visible = false; }
    this.sockets.forEach((m) => { m.visible = this.awake('tide'); });
    this.showAerie(this.st.story >= 8);
    this.windsongDrafts();
  }
  // ------------------------------------------------------------------ spires
  spireLabel(id, p) {
    if (this.st.story < 7) return this.st.story >= 6 ? `The ${SPIRES[id].name} is silent` : null;
    if (this.awake(id)) return null;
    if (id === 'echo') return this.echo.busy ? null : this.echo.heard ? 'Listen to the Echo Spire again' : 'Listen to the Echo Spire';
    if (id === 'tide') return p.carry && p.carry.crystal !== undefined ? null : `Tide Spire: ${this.placedCount()}/3 song crystals`;
    if (id === 'wind') return this.windRunning() ? null : 'Strike the Wind Spire';
    return null;
  }
  spireAct(id, p) {
    const g = this.game;
    if (this.st.story < 7) { g.toast(p, 'Cold stone, faintly humming. Professor Ilse might know what it is.'); return; }
    if (id === 'echo') this.listen(p);
    else if (id === 'tide') g.toast(p, 'Three empty sockets glisten. Song crystals have washed up along the beach.');
    else if (id === 'wind') this.startWind(p);
  }
  showSpire(id) { const s = this.spires[id], on = this.awake(id); s.gem.material = on ? s.on : s.off; s.beam.visible = on; }
  wake(id, p) {
    const g = this.game, s = SPIRES[id];
    if (this.awake(id)) return;
    this.C.spires[id] = this.st.day; this.showSpire(id);
    const n = Object.keys(this.C.spires).length;
    g.banner(null, `The ${s.name} sings`, `${n}/3 spires awake. A beam of light climbs into the sky.`);
    g.audio.sfx('fanfare'); g.audio.sfx('discover', p.pos);
    g.tools.ring({ pos: new THREE.Vector3(s.x, this.spires[id].y + 9, s.z) }, '#9FF3E4', 9);
    for (const q of g.players) if (q) q.rec.journal.unshift({ day: this.st.day, text: `Woke the ${s.name} ${s.where}.` });
    g.log(`${p.name} woke the ${s.name}.`, p); p.rec.xp.explorer += 10;
    if (n >= 3) this.later(5.5, () => this.reveal());
  }
  reveal() {
    const g = this.game;
    this.showAerie(true); g.story.advance(8);
    g.banner(null, 'Something answers', 'Three beams meet high above the valley – and an island of stone and grass hangs in the sky. The Aerie.');
    g.audio.sfx('rumble');
    g.log('An island appeared in the sky above the valley.');
  }
  // ------------------------------------------------------------------ echo
  listen(p) {
    const g = this.game, E = this.echo;
    if (E.busy) return;
    if (!E.seq.length || !E.heard) E.seq = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4));
    E.busy = true; E.idx = 0; E.heard = false;
    g.toast(p, 'The spire hums five notes. Strike the chime stones in the same order.');
    E.seq.forEach((k, i) => this.later(0.9 + i * 0.75, () => this.chime(k)));
    this.later(0.9 + E.seq.length * 0.75, () => { E.busy = false; E.heard = true; });
  }
  chime(i) { const s = this.stones[i]; s.flashT = 0.5; s.cap.material = s.on; this.game.audio.tone(s.f, 0.9, { type: 'triangle', vol: 0.22 }); this.game.audio.tone(s.f * 2, 0.6, { type: 'sine', vol: 0.06 }); }
  strike(p, i) {
    const g = this.game, E = this.echo;
    this.chime(i); p.anim.play('interact', 0.5);
    if (E.busy) return;
    if (!E.heard) { g.toast(p, 'A pretty note. Listen to the spire first.'); return; }
    if (E.seq[E.idx] === i) {
      E.idx++;
      if (E.idx >= E.seq.length) { E.heard = false; this.later(0.6, () => this.wake('echo', p)); }
    } else {
      E.heard = false; E.idx = 0; g.audio.sfx('bonk', p.pos);
      g.toast(p, 'The notes clash. The spire falls silent – listen again.');
    }
  }
  // ------------------------------------------------------------------ tide
  placedCount() { return this.crystals.filter((c) => c.placed).length; }
  placeCrystal(c, x, z) { c.x = x; c.z = z; c.m.position.set(x, this.game.world.height(x, z) + 0.05, z); c.m.visible = !c.placed; }
  pickCrystal(p, c) {
    const g = this.game; if (p.carry) return;
    c.carried = p; c.m.visible = false;
    p.pickUpCarry({ item: 'crystal', crystal: c.i, prop: 'songCrystal', drop: (q) => { c.carried = null; this.placeCrystal(c, q.pos.x + Math.sin(q.yaw) * 0.8, q.pos.z + Math.cos(q.yaw) * 0.8); } });
    g.audio.tone(880, 0.5, { type: 'sine', vol: 0.12 }); g.toast(p, 'The crystal sings softly in your arms. Bring it to the Tide Spire.');
  }
  socket(p) {
    const g = this.game, c = this.crystals[p.carry.crystal];
    p.carry = null; p.anim.stopAction('carry'); c.carried = null; c.placed = true; c.m.visible = false;
    const n = this.placedCount(); this.sockets[n - 1].visible = true;
    g.audio.tone(660 * 2 ** (n / 6), 1.2, { type: 'triangle', vol: 0.2 });
    if (n >= 3) this.later(0.8, () => this.wake('tide', p)); else g.toast(p, `Song crystal set: ${n}/3.`);
  }
  // ------------------------------------------------------------------ wind
  now() { return this.t; }
  windRunning() { return this.wind.until > this.t; }
  startWind(p) {
    const g = this.game; if (this.windRunning()) return;
    this.wind.until = this.t + WIND_TIME; this.wind.lit = [false, false, false]; this.braziers.forEach((b) => { b.fire.visible = false; });
    g.audio.sfx('whoosh', p.pos); p.anim.play('interact', 0.6);
    g.toast(null, `🔥 The Wind Spire draws a long breath. Light all three braziers in ${WIND_TIME} seconds!`, 'big');
  }
  light(p, i) {
    const g = this.game; if (!this.windRunning() || this.wind.lit[i]) return;
    this.wind.lit[i] = true; this.braziers[i].fire.visible = true; g.audio.sfx('pulse', p.pos);
    const n = this.wind.lit.filter(Boolean).length;
    if (n >= 3) { this.wind.until = 0; this.later(0.5, () => this.wake('wind', p)); } else g.toast(null, `🔥 Brazier ${n}/3 – ${Math.ceil(this.wind.until - this.t)}s left`);
  }
  // ------------------------------------------------------------------ the Aerie
  buildAerie() {
    const g = this.game, A = AERIE, top = A.y;
    const root = this.aerie = group(g.scene, { p: [A.x, top, A.z] });
    part(root, cyl(A.r, A.r - 0.6, 1.4, 44), M('vegetation', 'moss'), { p: [0, -0.7, 0] });
    part(root, lathe([[0.001, -22], [2.5, -18], [6, -12], [10, -5], [A.r - 0.4, -1.3]], 11, 'aerie'), M('stone', 'stone'));
    part(root, lathe([[0.001, -16], [2, -13], [5, -8], [8, -3.5], [10.5, -1.4]], 9, 'aerie2'), M('stone', 'clay'), { p: [2.5, -1, 1.5], s: [0.6, 0.7, 0.6] });
    const cols = [[-7, -4, 4.5], [-8, 2, 3], [-3, -9, 4], [4, -9, 2.2]];
    for (const [x, z, h] of cols) { const c = createProp('column', { h, broken: h < 3 }); c.position.set(x, 0, z); root.add(c); }
    const arch = createProp('ruinArch', {}); arch.position.set(-6, 0, -7.5); arch.rotation.y = 0.6; root.add(arch);
    for (const [x, z, s] of [[6, 5, 1.1], [-9, 6, 0.9], [8, -4, 0.8]]) { const t = createTree({ kind: 'round', seed: x * 3 + z, size: s, leaf: 'fern' }); t.position.set(x, 0, z); root.add(t); }
    for (const [x, z] of [[2, 8], [-4, 9], [10, 1], [-10, -2]]) { const s = createShrub({ seed: x + z * 5, leaf: 'mint', flowers: 'glow', size: 0.6 }); s.position.set(x, 0, z); root.add(s); }
    this.pebbles = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = A.r + 3 + (i % 3) * 2; const rk = createRock({ seed: 40 + i, size: 0.8 + (i % 3) * 0.5, moss: i % 2 === 0 }); rk.position.set(Math.cos(a) * r, -3 - (i % 4) * 2.5, Math.sin(a) * r); root.add(rk); this.pebbles.push({ m: rk, y: rk.position.y, ph: i }); }
    // nest + elder
    const nest = group(root, { p: [5, 0, -5] });
    part(nest, torus(2.2, 0.55, 10, 28), M('wood', 'clay'), { r: [Math.PI / 2, 0, 0], p: [0, 0.3, 0], s: [1, 1, 0.7] });
    part(nest, cyl(2.0, 2.0, 0.2, 24), M('vegetation', 'sage'), { p: [0, 0.15, 0] });
    for (let i = 0; i < 3; i++) part(nest, sphere(0.22, 12, 10), glowM('glow', 'egg'), { p: [Math.cos(i * 2.1) * 0.6, 0.4, Math.sin(i * 2.1) * 0.6], s: [1, 1.25, 1] });
    const elder = this.elder = createCreature({ plan: 'floater', size: 4.2, body: 'ivory', belly: 'lilac', accent: 'mustard', glow: 'glow', seed: 99 });
    elder.root.position.set(5, 3.2, -5); root.add(elder.root);
    // colliders (enabled only when the Aerie is visible)
    this.aerieCols = [g.world.col.add({ type: 'circle', x: A.x, z: A.z, r: A.r - 0.3, y0: top - 4, y1: top, walkable: true, noCam: true })];
    for (const [x, z] of cols) this.aerieCols.push(g.world.col.add({ type: 'circle', x: A.x + x, z: A.z + z, r: 0.6, y0: top - 0.5, y1: top + 5 }));
    this.aerieCols.push(g.world.col.add({ type: 'circle', x: A.x + 5, z: A.z - 5, r: 2.4, y0: top - 0.5, y1: top + 0.6 }));
    g.interactions.add({ id: 'elder', pos: { x: A.x + 5, y: top + 1.5, z: A.z - 2.2 }, r: 4.5, prio: 1.2, label: () => (this.aerie.visible ? (this.st.flags.windsong ? 'Sit with the Elder Driftwing' : 'Approach the Elder Driftwing') : null), act: (p) => this.meetElder(p) });
    // updraft column below the Aerie
    this.drafts = []; this.mainDraft = this.makeDraft(UPDRAFT.x, UPDRAFT.z, g.world.height(UPDRAFT.x, UPDRAFT.z), top + 3.5, UPDRAFT.r);
    this.showAerie(false);
  }
  makeDraft(x, z, y0, top, r) {
    const g = this.game, grp = group(g.scene, { p: [x, y0, z] }), H = top - y0, m = beamMat(); m.opacity = 0.07;
    part(grp, cyl(r, r, H, 24, true), m, { p: [0, H / 2, 0] }).castShadow = false;
    const rings = []; for (let i = 0; i < 8; i++) { const ring = part(grp, torus(r * 0.85, 0.05, 6, 32), beamMat(), { r: [Math.PI / 2, 0, 0] }); ring.castShadow = false; rings.push(ring); }
    part(grp, cyl(r + 0.6, r + 0.8, 0.12, 28), M('stone', 'stone'), { p: [0, 0.06, 0] });
    const d = { x, z, y0, top, r, grp, rings, H }; this.drafts.push(d); return d;
  }
  showAerie(on) {
    this.aerie.visible = on; this.mainDraft.grp.visible = on; this.mainDraft.on = on;
    for (const c of this.aerieCols) c.enabled = on;
  }
  windsongDrafts() {
    if (!this.st.flags.windsong) return;
    const g = this.game, have = new Set(this.drafts.map((d) => d.id));
    for (const [id, w] of Object.entries(WAYPOSTS)) {
      if (have.has(id) || !g.wayposts.on(id)) continue;
      const x = w.x - 3.2, z = w.z - 1.5, y = g.world.height(x, z);
      const d = this.makeDraft(x, z, y, y + 26, 2.2); d.id = id; d.on = true;
    }
  }
  /** Called by the player each frame while airborne: updrafts lift gliders and pull them to the column centre. */
  lift(p, dt) {
    if (p.loc !== 'world') return;
    for (const d of this.drafts) {
      if (!d.on) continue;
      const dx = d.x - p.pos.x, dz = d.z - p.pos.z, r = Math.hypot(dx, dz);
      if (r > d.r + 0.6 || p.pos.y > d.top + 2 || p.pos.y < d.y0 - 1) continue;
      if (p.mode === 'glide') {
        const want = Math.max(-1, Math.min(9, (d.top - p.pos.y) * 1.6)); p.vel.y += (want - p.vel.y) * (1 - Math.exp(-5 * dt));
        if (p.pos.y < d.top - 3) { const k = 1 - Math.exp(-6 * dt); p.vel.x += (dx * 1.6 - p.vel.x) * k; p.vel.z += (dz * 1.6 - p.vel.z) * k; }
      } else if (p.mode === 'foot' && !p.rec.equipment.includes('glider') && !p.draftHint) {
        p.draftHint = true; this.game.toast(p, 'The wind roars upward here. With a glider you could ride it.', 'big');
      } else if (p.mode === 'foot' && p.grounded && !p.draftTip) { p.draftTip = true; this.game.toast(p, '[jump] then hold [jump] in the air to glide into the updraft.'); }
      return;
    }
  }
  meetElder(p) {
    const g = this.game, f = this.st.flags;
    if (f.windsong) { g.dialogue.say(p, 'The Elder Driftwing', ['(The wind hums through its fins. It seems content to watch the valley with you.)']); return; }
    f.aerie = true;
    g.dialogue.say(p, 'The Elder Driftwing', [
      '(A voice like wind through chimes, felt more than heard.) Little builders. The spires sing again. I heard you from the clouds.',
      'Long ago your kind and mine kept the valley\'s song together. The stones held the notes; we carried them on the wind.',
      'Take the Windsong. Where your old stones wake, the air will rise to meet you. Fly further. Fall softer.',
      'And when you are ready – follow the obelisk\'s light north-east. Another valley is waking. It will need friends.',
    ], () => this.windsong(p));
  }
  windsong(p) {
    const g = this.game, st = this.st;
    st.flags.windsong = true; this.windsongDrafts();
    for (const q of g.players) if (q) { q.give('decor_feather', 1); q.rec.journal.unshift({ day: st.day, text: 'The Elder Driftwing taught us the Windsong.' }); }
    g.story.advance(9, p);
    g.banner(null, 'The Windsong', 'Updrafts now rise beside every woken waypost. Your glider flies further and falls softer.');
    g.addFunds(500, 'Archive grant: the Aerie'); st.reputation += 10;
    g.npcs.rememberAll('the Brightwater pair found an island in the sky');
    g.log('The Elder Driftwing taught the Windsong.');
  }
  // ------------------------------------------------------------------ objectives
  steps(p) {
    const st = this.st, g = this.game, out = [], W = [140, 30];
    const glider = p.rec.equipment.includes('glider');
    const gliderStep = ['m', st.research.done.glider ? 'Fabricate a Canopy Glider at the workshop' : 'Research the Canopy Glider at the workshop desk (observe Driftwings first)', W];
    if (st.story === 6) out.push(['a', 'Tell Professor Ilse what the island obelisk showed', [-40, 14]]);
    if (st.story === 7) {
      if (this.windRunning()) { const n = this.wind.lit.filter(Boolean).length, b = this.braziers.find((x, i) => !this.wind.lit[i]); out.push(['a', `Light the braziers: ${n}/3 · ${Math.ceil(this.wind.until - this.t)}s`, b ? [b.x, b.z] : null]); }
      else if (p.carry && p.carry.crystal !== undefined) out.push(['a', 'Carry the song crystal to the Tide Spire', [SPIRES.tide.x, SPIRES.tide.z]]);
      for (const [id, s] of Object.entries(SPIRES)) if (!this.awake(id)) out.push(['a', `Wake the ${s.name} ${s.where}`, [s.x, s.z]]);
      if (!glider) out.push(gliderStep);
    }
    if (st.story === 8) {
      if (!glider) out.push(gliderStep, ['a', 'Get a Canopy Glider, then ride the updraft below the Aerie', [UPDRAFT.x, UPDRAFT.z]]);
      else if (this.onAerie(p)) out.push(['a', 'Meet whoever lives on the Aerie', [AERIE.x + 5, AERIE.z - 5]]);
      else out.push(['a', 'Glide into the updraft below the Aerie and ride it up', [UPDRAFT.x, UPDRAFT.z]]);
    }
    const c3 = st.story >= 9 && g.chapter3 ? g.chapter3.steps(p) : [];
    if (c3.length) out.push(...c3);
    else if (st.story >= 9) { const S = g.standing, n = S && S.next(); out.push(['m', n ? `Become ${/^[AEIOU]/.test(n.name) ? 'an' : 'a'} ${n.name} of Wildborough (standing ${Math.round(S.rep())}/${n.at}): help residents, throw parties, fund projects` : 'Pillar of Wildborough – the town is yours to enjoy'], ['m', 'Grow Brightwater: businesses, sanctuary, Network Cartography research']); }
    return out;
  }
  onAerie(p) { return p.loc === 'world' && p.pos.y > AERIE.y - 2 && dist(p.pos.x, p.pos.z, AERIE.x, AERIE.z) < AERIE.r + 1; }
  // ------------------------------------------------------------------ per frame
  update(dt) {
    this.t += dt;
    const due = [];
    for (const t of this.timers) { t.t -= dt; if (t.t <= 0) due.push(t); }
    if (due.length) { this.timers = this.timers.filter((t) => t.t > 0); for (const t of due) { try { t.fn(); } catch (e) { console.warn(e); } } }
    for (const s of this.stones) if (s.flashT > 0) { s.flashT -= dt; if (s.flashT <= 0) s.cap.material = s.off; }
    if (this.wind.until && !this.windRunning() && this.wind.lit.some(Boolean) && !this.awake('wind')) {
      this.wind.lit = [false, false, false]; this.braziers.forEach((b) => { b.fire.visible = false; });
      this.game.toast(null, 'The braziers gutter out. Strike the Wind Spire to try again – split up to reach them all!');
    }
    if (this.wind.until && !this.windRunning()) this.wind.until = 0;
    for (const s of Object.values(this.spires)) if (s.beam.visible) s.beam.material.opacity = 0.22 + Math.sin(this.t * 1.7) * 0.06;
    for (const d of this.drafts) if (d.on && d.grp.visible) d.rings.forEach((r, i) => { const k = ((this.t * 0.35 + i / d.rings.length) % 1); r.position.y = k * d.H; r.material.opacity = 0.45 * Math.sin(k * Math.PI); });
    if (this.aerie.visible) {
      for (const b of this.pebbles) b.m.position.y = b.y + Math.sin(this.t * 0.6 + b.ph) * 0.4;
      const e = this.elder; e.root.position.y = 3.2 + Math.sin(this.t * 0.8) * 0.35; e.root.rotation.y = Math.sin(this.t * 0.15) * 0.6 - 0.8; e.update(dt, { state: 'idle' });
    }
  }
}
