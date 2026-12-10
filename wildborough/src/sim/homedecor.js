// Decorating Brightwater House: buy furniture, place it, move it, recolour it, put it in storage, and pick the
// glazes for the walls, the floor and the trim. Build mode indoors works like it does outside (a ghost in front of
// you, green fits / red doesn't), but it snaps to a quarter-metre grid and keeps doorways and work spots clear.
// The beds, stove, wardrobe, pantry, desk and shelves stay where they are – everything else is yours to arrange.
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { M } from '../render/materials.js';
import { INTERIORS } from '../world/interiors.js';
import { clamp, fmtMoney, fmtTime, pick } from '../core/util.js';

// r: spacing radius · box: collider half-extents [hx, hz, height] (none for rugs) · colors: glazes it comes in
export const FURNITURE = {
  sofa: { name: 'Sofa', icon: '🛋️', cost: 320, r: 1.0, box: [1.05, 0.5, 0.9], colors: ['mustard', 'teal', 'terracotta', 'sage', 'plum', 'midnight', 'rose'] },
  armchair: { name: 'Armchair', icon: '💺', cost: 220, r: 0.55, box: [0.5, 0.45, 1.0], colors: ['teal', 'terracotta', 'mustard', 'moss', 'plum', 'coral', 'midnight'] },
  table: { name: 'Round table', icon: '🍽️', cost: 140, r: 0.75, box: [0.7, 0.7, 0.85], round: true, colors: ['cream', 'clay', 'sand', 'rust', 'honey'] },
  chair: { name: 'Chair', icon: '🪑', cost: 60, r: 0.35, box: [0.27, 0.27, 1.0], colors: ['clay', 'cream', 'rust', 'honey', 'teal', 'terracotta'] },
  sideTable: { name: 'Side table', icon: '🪴', cost: 90, r: 0.35, box: [0.3, 0.3, 0.65], round: true, colors: ['mustard', 'teal', 'terracotta', 'cream', 'midnight'] },
  lamp: { name: 'Floor lamp', icon: '💡', cost: 80, r: 0.3, box: [0.22, 0.22, 1.7], round: true, colors: ['butter', 'mint', 'blush', 'sky', 'lilac'] },
  plant: { name: 'Potted plant', icon: '🌿', cost: 40, r: 0.32, box: [0.28, 0.28, 0.9], round: true, colors: ['terracotta', 'teal', 'mustard', 'cream', 'midnight'] },
  pottedTree: { name: 'Potted tree', icon: '🌳', cost: 120, r: 0.4, box: [0.33, 0.33, 2.0], round: true, colors: ['teal', 'terracotta', 'cream', 'midnight', 'mustard'] },
  rug: { name: 'Oval rug', icon: '🟠', cost: 100, r: 1.3, rug: true, colors: ['terracotta', 'teal', 'plum', 'moss', 'midnight', 'mustard'] },
  roundRug: { name: 'Round rug', icon: '⭕', cost: 110, r: 1.0, rug: true, colors: ['sage', 'sky', 'blush', 'lilac', 'butter', 'terracotta'] },
  stripeRug: { name: 'Striped runner', icon: '🟰', cost: 110, r: 1.2, rug: true, colors: ['terracotta', 'teal', 'mustard', 'plum', 'moss'] },
  floorCushions: { name: 'Floor cushions', icon: '🟡', cost: 70, r: 0.6, box: [0.55, 0.55, 0.4], round: true, walk: true, colors: ['coral', 'teal', 'mustard', 'lilac', 'sage'] },
  bookcase: { name: 'Bookcase', icon: '📚', cost: 260, r: 0.7, box: [0.66, 0.24, 2.0], colors: ['rust', 'clay', 'cream', 'honey', 'teal'] },
  dresser: { name: 'Dresser', icon: '🗄️', cost: 240, r: 0.68, box: [0.66, 0.28, 1.0], colors: ['sage', 'sky', 'blush', 'butter', 'teal', 'midnight'] },
  clock: { name: 'Grandfather clock', icon: '🕰️', cost: 300, r: 0.35, box: [0.3, 0.22, 2.0], colors: ['clay', 'rust', 'honey', 'midnight'] },
  gramophone: { name: 'Gramophone', icon: '🎺', cost: 280, r: 0.4, box: [0.3, 0.25, 1.2], colors: ['rust', 'clay', 'teal', 'midnight'] },
  radio: { name: 'Valve radio', icon: '📻', cost: 180, r: 0.35, box: [0.3, 0.22, 1.1], colors: ['teal', 'terracotta', 'mustard', 'mint', 'cream'] },
  globeStand: { name: 'Globe', icon: '🌍', cost: 160, r: 0.32, box: [0.25, 0.25, 1.3], round: true, colors: ['rust', 'clay', 'honey'] },
  piano: { name: 'Upright piano', icon: '🎹', cost: 600, r: 0.85, box: [0.78, 0.45, 1.5], colors: ['midnight', 'ink', 'teal', 'rust', 'cream'] },
  fishTank: { name: 'Fish tank', icon: '🐠', cost: 340, r: 0.55, box: [0.52, 0.25, 1.3], colors: ['clay', 'rust', 'teal', 'cream'] },
  petBed: { name: 'Pet bed', icon: '🧺', cost: 90, r: 0.5, rug: true, colors: ['terracotta', 'teal', 'mustard', 'plum', 'sage'] },
  petBowl: { name: 'Pet bowls', icon: '🥣', cost: 40, r: 0.4, rug: true, colors: ['teal', 'terracotta', 'mustard', 'midnight'] },
};
export const FURN_ORDER = Object.keys(FURNITURE);
export const WALLS = ['cream', 'butter', 'mint', 'sky', 'blush', 'lilac', 'sage', 'ivory', 'sand', 'bone'];
export const FLOORS = ['clay', 'sand', 'rust', 'honey', 'slate', 'cream', 'teal', 'plum'];
export const TRIMS = ['teal', 'terracotta', 'mustard', 'midnight', 'moss', 'plum', 'coral', 'rust'];
const MOVABLE = new Set(['sofa', 'rug', 'table', 'lamp', 'plant', 'chair']);
const STEP = Math.PI / 4;
const okMat = new THREE.MeshBasicMaterial({ color: '#7CE0A0', transparent: true, opacity: 0.45, depthWrite: false });
const badMat = new THREE.MeshBasicMaterial({ color: '#F07A6A', transparent: true, opacity: 0.45, depthWrite: false });
const pickMat = new THREE.MeshBasicMaterial({ color: '#F1D486', transparent: true, opacity: 0.35, depthWrite: false });
const DEF = INTERIORS.home;
const TUNES = [[0, 4, 7, 12, 7, 4, 0], [7, 5, 4, 2, 0, 2, 4, 0], [0, 0, 7, 7, 9, 9, 7], [4, 7, 11, 12, 11, 7, 4, 7], [12, 11, 9, 7, 9, 7, 4, 0]];
const NEWS = ['Fennel & Co. reports a run on pickling jars.', 'The Mayor reminds everyone that the fountain is not a bath.', 'Lost: one brass spanner, answers to nothing. Return to Oona.', 'A ship was seen off the far coast flying lantern flags.',
  'The café\'s scone of the week is cherry and cardamom.', 'Gardeners: the old almanac says sow your beans after the first warm rain.', 'Someone has been leaving tiny hats on the plaza statues. Police are baffled. We have no police.'];
const KEEP_CLEAR = [[0, 4.4, 1.5], ...Object.values(DEF.spots).map(([x, z]) => [x, z, 0.75])]; // doorway + work spots

export class HomeDecor {
  constructor(game) {
    this.game = game; this.items = new Map();
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), okMat); this.ring.rotation.x = -Math.PI / 2;
    const home = game.interiors.get('home');
    this.home = home; this.root = new THREE.Group(); home.root.add(this.root);
    game.interactions.add({ id: 'home_decorate', loc: 'home', pos: { x: home.origin.x - 1.9, y: 0, z: home.origin.z + 4.2 }, r: 1.6, prio: 0.2, label: () => '🛋️ Decorate the house', act: (p) => this.open(p) });
  }
  /** Starter furniture comes from the home's own layout. */
  get data() {
    const st = this.game.state;
    if (!st.home) {
      st.home = { items: [], stored: {}, wall: DEF.wall, floor: DEF.floor, trim: DEF.trim, next: 1 };
      for (const [t, x, z, rot, cfg] of DEF.furniture) if (MOVABLE.has(t)) st.home.items.push({ id: st.home.next++, t, x, z, rot, color: (cfg && cfg.color) || FURNITURE[t].colors[0] });
    }
    return st.home;
  }
  load() {
    for (const id of [...this.items.keys()]) this.despawn(id);
    for (const rec of this.data.items) if (FURNITURE[rec.t]) this.spawn(rec);
    this.applySurfaces();
    this.game.interiors.setDecor(this.game.state.property.decor);
  }
  spawn(rec) {
    const def = FURNITURE[rec.t], o = this.home.origin;
    const obj = createProp(rec.t, { color: rec.color });
    obj.position.set(rec.x, 0, rec.z); obj.rotation.y = rec.rot; this.root.add(obj);
    const it = { rec, def, obj, cols: [] };
    if (def.box) {
      const [hx, hz, h] = def.box;
      it.cols.push(this.game.world.col.add(def.round ? { type: 'circle', x: o.x + rec.x, z: o.z + rec.z, r: Math.max(hx, hz), y0: -1, y1: h, loc: 'home', homeFurn: rec.id, walkable: !!def.walk }
        : { type: 'box', x: o.x + rec.x, z: o.z + rec.z, hx, hz, rot: rec.rot, y0: -1, y1: h, loc: 'home', homeFurn: rec.id, walkable: !!def.walk }));
    }
    const use = { piano: 'Play the piano', gramophone: 'Wind the gramophone', radio: 'Listen to the radio', clock: 'Check the clock', fishTank: 'Feed the fish', petBowl: 'Fill the bowls' }[rec.t];
    if (use) this.game.interactions.add({ id: 'hf' + rec.id, loc: 'home', pos: { x: o.x + rec.x + Math.sin(rec.rot) * 0.9, y: 0, z: o.z + rec.z + Math.cos(rec.rot) * 0.9 }, r: 1.5, prio: 0.3, label: () => (use === 'Wind the gramophone' && it.playing ? 'Stop the record' : use), act: (p) => this.use(p, it) });
    obj.traverse((m) => { if (m.userData.swing || m.userData.spinY || m.userData.swim) (it.anim || (it.anim = [])).push(m); });
    this.items.set(rec.id, it);
    return it;
  }
  despawn(id) {
    const it = this.items.get(id); if (!it) return;
    for (const c of it.cols) this.game.world.col.remove(c);
    this.game.interactions.remove('hf' + id);
    it.obj.parent && it.obj.parent.remove(it.obj);
    this.items.delete(id);
  }
  /** Where the first table stands (decor sits on it), in room coordinates. */
  tableAt() { for (const it of this.items.values()) if (it.rec.t === 'table') return it.rec; return null; }
  has(t) { for (const it of this.items.values()) if (it.rec.t === t) return it; return null; }
  firstOf(t) { const it = this.has(t); return it ? { x: this.home.origin.x + it.rec.x, z: this.home.origin.z + it.rec.z, rot: it.rec.rot } : null; }
  applySurfaces() {
    const d = this.data, s = this.home.surf; if (!s) return;
    for (const m of s.wall) m.material = M('porcelain', d.wall);
    for (const m of s.floor) m.material = M('wood', d.floor);
    for (const m of s.trim) m.material = M('enamel', d.trim);
  }
  /** Comfort from furnishing: variety beyond the starter set, and a room painted to your taste. */
  comfortBonus() {
    const d = this.data, kinds = new Set(d.items.map((r) => r.t));
    let b = clamp(kinds.size - 6, 0, 8);
    if (d.wall !== DEF.wall || d.floor !== DEF.floor || d.trim !== DEF.trim) b += 1;
    return b;
  }

  use(p, it) {
    const g = this.game, A = g.audio, t = it.rec.t;
    p.anim.play('interact', 0.6);
    if (t === 'piano') {
      const tune = pick(Math.random, TUNES);
      tune.forEach((s, i) => A.tone(392 * 2 ** (s / 12), 0.7, { type: 'triangle', vol: 0.1, delay: i * 0.24 }));
      tune.forEach((s, i) => i % 2 || A.tone(196 * 2 ** (s / 12), 0.9, { type: 'sine', vol: 0.06, delay: i * 0.24 }));
      g.toast(p, '🎹 ♪ ♫ ♪'); p.anim.play('tinker', 2);
      if (!this.data.played) { this.data.played = true; g.toast(p, 'The house sounds lived in.'); }
    } else if (t === 'gramophone') { it.playing = !it.playing; it.beat = 0; g.toast(p, it.playing ? '🎺 A crackly old waltz fills the house.' : 'The record winds down.'); }
    else if (t === 'radio') { A.burst(0.5, { vol: 0.06, freq: 2000 }); g.toast(p, `📻 Valley Wireless: ${pick(Math.random, NEWS)} Tomorrow – ${g.weather.forecastText()}.`); }
    else if (t === 'clock') { g.toast(p, `🕰️ ${fmtTime(g.state.hour)}`); A.sfx('chime'); }
    else if (t === 'petBowl') {
      const P = g.pets, day = g.state.day, home = P ? P.list.filter((q) => q.loc === 'home') : [];
      if (!home.length) { g.toast(p, 'You fill the bowls. Now all you need is a pet.'); return; }
      if (this.data.bowlDay === day) { g.toast(p, 'The bowls are still full from earlier.'); return; }
      this.data.bowlDay = day; A.sfx('pickup');
      for (const q of home) { if (q.rec.needs) q.rec.needs.food = 1; if (q.rec.bond && P.daily(q.rec, 'bowl', p.slot)) P.addBond(q, p.slot, 1.5); q.goal = { x: this.home.origin.x + it.rec.x, z: this.home.origin.z + it.rec.z + 0.5 }; q.state = 'eat'; q.stateT = 3; }
      g.toast(p, `${home.map((q) => q.rec.name).join(' and ')} come${home.length > 1 ? '' : 's'} running for dinner. ♥`);
    }
    else if (t === 'fishTank') { g.toast(p, '🐠 The fish does a happy little loop.'); it.fed = 2; A.sfx('tick'); }
  }
  // ------------------------------------------------------------ decorating mode (p.build with home: true)
  open(p) {
    const g = this.game;
    if (p.loc !== 'home') { g.toast(p, 'Decorate from inside Brightwater House.'); return; }
    if (p.dialog) g.dialogue.close(p); if (p.menuOpen) g.device.close(p);
    const last = this.data.last && this.data.last[p.slot];
    p.build = { home: true, idx: Math.max(0, FURN_ORDER.indexOf(last)), rot: Math.round(p.yaw / STEP) * STEP, ci: 0, ghost: null, x: 0, z: 0, why: null, target: null };
    p.uiGrace = 0.25;
    this.makeGhost(p); g.audio.sfx('click');
    if (!this.data.seen) { this.data.seen = true; g.banner(p, '🛋️ Decorating', 'Place furniture anywhere in the house. Picked-up pieces go to storage, ready to place again for free.'); }
  }
  close(p) {
    const b = p.build; if (!b) return;
    if (b.ghost) b.ghost.parent && b.ghost.parent.remove(b.ghost);
    if (b.mark) b.mark.parent && b.mark.parent.remove(b.mark);
    p.build = null; p.uiGrace = 0.25;
  }
  def(p) { return FURNITURE[FURN_ORDER[p.build.idx]]; }
  color(p) { const d = this.def(p); return d.colors[p.build.ci % d.colors.length]; }
  makeGhost(p) {
    const b = p.build, t = FURN_ORDER[b.idx];
    if (b.ghost) b.ghost.parent.remove(b.ghost);
    const gh = createProp(t, { color: this.color(p) });
    gh.traverse((o) => { if (o.isMesh) { o.material = okMat; o.castShadow = false; o.receiveShadow = false; } });
    gh.renderOrder = 2; this.root.add(gh); b.ghost = gh;
    if (!b.mark) { b.mark = this.ring.clone(); this.root.add(b.mark); }
    (this.data.last || (this.data.last = {}))[p.slot] = t;
  }
  control(p, pressed) {
    const g = this.game, b = p.build, o = this.home.origin;
    if (p.loc !== 'home') return this.close(p);
    if (pressed.back || pressed.menu) { this.close(p); g.toast(p, 'Done decorating.'); return; }
    if (pressed.lb || pressed.rb) { b.idx = (b.idx + (pressed.rb ? 1 : -1) + FURN_ORDER.length) % FURN_ORDER.length; b.ci = 0; this.makeGhost(p); g.audio.sfx('tick'); }
    if (pressed.left || pressed.right) { b.rot += pressed.right ? -STEP : STEP; g.audio.sfx('tick'); }
    if (pressed.up) {
      if (b.target) { this.recolour(p, b.target); return; }
      b.ci++; this.makeGhost(p); g.audio.sfx('tick');
    }
    if (pressed.down) { this.catalogue(p); return; }
    const def = this.def(p), d = 1.0 + def.r;
    b.x = Math.round((p.pos.x - o.x + Math.sin(p.yaw) * d) * 4) / 4; b.z = Math.round((p.pos.z - o.z + Math.cos(p.yaw) * d) * 4) / 4;
    b.why = this.check(FURN_ORDER[b.idx], b.x, b.z, b.rot);
    b.target = this.pickTarget(p);
    b.ghost.position.set(b.x, 0.02, b.z); b.ghost.rotation.y = b.rot;
    const m = b.why ? badMat : okMat;
    if (b.ghost.userData.m !== m) { b.ghost.traverse((q) => { if (q.isMesh) q.material = m; }); b.ghost.userData.m = m; b.mark.material = m; }
    b.ghost.visible = !b.target;
    if (b.target) { b.mark.position.set(b.target.rec.x, 0.05, b.target.rec.z); b.mark.scale.setScalar(b.target.def.r); b.mark.material = pickMat; b.ghost.userData.m = null; }
    else { b.mark.position.set(b.x, 0.05, b.z); b.mark.scale.setScalar(def.r); }
    if (pressed.act) this.place(p);
    if (pressed.tool && b.target) this.store(p, b.target);
  }
  /** Why a piece can't go here (room coordinates), or null. */
  check(t, x, z, rot, ignore) {
    const g = this.game, def = FURNITURE[t], d = this.data;
    const have = d.stored[t] || 0;
    if (!have && g.state.funds < def.cost) return `Needs ${fmtMoney(def.cost)}`;
    if (d.items.length >= 60) return 'The house is full – store something first';
    const c0 = Math.abs(Math.cos(rot)), s0 = Math.abs(Math.sin(rot));
    const ex = def.box ? c0 * def.box[0] + s0 * def.box[1] : def.r * 0.8, ez = def.box ? s0 * def.box[0] + c0 * def.box[1] : def.r * 0.8;
    if (Math.abs(x) > DEF.w / 2 - ex - 0.05 || Math.abs(z) > DEF.d / 2 - ez - 0.05) return 'Against the wall';
    if (!def.rug || t === 'petBed' || t === 'petBowl') for (const [cx, cz, cr] of KEEP_CLEAR) if (Math.hypot(x - cx, z - cz) < cr + def.r * 0.7) return cz > 4 ? 'Keep the doorway clear' : 'Keep that spot clear';
    if (def.rug) {
      if (t === 'petBed' || t === 'petBowl') for (const it of this.items.values()) if (it.rec !== ignore && (it.rec.t === 'petBed' || it.rec.t === 'petBowl') && Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.8) return 'Too close to the other one';
      return null; // rugs go under things
    }
    const o = this.home.origin, r = def.r * 0.75;
    for (const c of g.world.col.near(o.x + x, o.z + z, r + 4, 'home')) {
      if (c.homeFurn) continue;
      const wx = o.x + x, wz = o.z + z;
      if (c.type === 'circle') { if (Math.hypot(wx - c.x, wz - c.z) < c.r + r) return 'Something is in the way'; continue; }
      const dx = wx - c.x, dz = wz - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      const ex = lx - clamp(lx, -c.hx, c.hx), ez = lz - clamp(lz, -c.hz, c.hz);
      if (Math.hypot(ex, ez) < r && c.y1 < 4) return 'Something is in the way';
    }
    for (const it of this.items.values()) if (it.rec !== ignore && !it.def.rug && Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.72) return `Too close to the ${it.def.name.toLowerCase()}`;
    for (const q of g.players) if (q && q.loc === 'home' && Math.hypot(q.pos.x - o.x - x, q.pos.z - o.z - z) < def.r * 0.7 + 0.3) return 'Step back a little';
    return null;
  }
  /** The piece under the ghost: rugs are only picked while you hold a rug, so furniture can stand on them. */
  pickTarget(p) {
    const b = p.build, rugMode = !!this.def(p).rug; let best = null, bd = 1e9;
    for (const it of this.items.values()) {
      if (!!it.def.rug !== rugMode) continue;
      const d = Math.hypot(it.rec.x - b.x, it.rec.z - b.z) - it.def.r * (rugMode ? 0.6 : 0.8);
      if (d < 0.2 && d < bd) { bd = d; best = it; }
    }
    return best;
  }
  place(p) {
    const g = this.game, b = p.build, t = FURN_ORDER[b.idx], def = FURNITURE[t], d = this.data;
    if (b.target) { g.toast(p, `Store the ${b.target.def.name.toLowerCase()} first ([tool]), recolour it ([up]), or step away.`); return; }
    if (b.why) { g.toast(p, b.why); g.audio.sfx('bump', p.pos); return; }
    let paid = 0;
    if (d.stored[t]) { d.stored[t]--; if (!d.stored[t]) delete d.stored[t]; }
    else { paid = def.cost; g.state.funds -= paid; }
    const rec = { id: d.next++, t, x: b.x, z: b.z, rot: ((b.rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), color: this.color(p) };
    d.items.push(rec);
    const it = this.spawn(rec); it.obj.scale.setScalar(0.01); it.pop = 0;
    g.audio.sfx('build'); g.input.rumble(p.source, 0.2, 70); p.anim.play('interact', 0.4);
    g.toast(p, paid ? `${def.icon} ${def.name} placed · −${fmtMoney(paid)}` : `${def.icon} ${def.name} placed from storage`, paid ? 'money' : undefined);
    p.rec.xp.builder = (p.rec.xp.builder || 0) + 1;
    this.changed(t);
  }
  store(p, it) {
    const g = this.game, d = this.data;
    d.items = d.items.filter((r) => r !== it.rec);
    this.despawn(it.rec.id);
    d.stored[it.rec.t] = (d.stored[it.rec.t] || 0) + 1;
    g.audio.sfx('pickup'); p.anim.play('interact', 0.4);
    g.toast(p, `${it.def.icon} ${it.def.name} moved to storage`);
    this.changed(it.rec.t);
  }
  recolour(p, it) {
    const cols = it.def.colors, rec = it.rec;
    rec.color = cols[(cols.indexOf(rec.color) + 1) % cols.length];
    this.despawn(rec.id); this.spawn(rec);
    this.game.audio.sfx('tick'); p.anim.play('interact', 0.3);
    p.build.target = null;
  }
  changed(t) {
    if (t === 'table') this.game.interiors.setDecor(this.game.state.property.decor);
    this.game.bus.emit('furnished', t);
  }
  catalogue(p) {
    const g = this.game, b = p.build, d = this.data;
    const cyc = (key, list, label, icon) => ({ label: `${icon} ${label}: ${d[key]}`, hint: 'Cycle through the glazes – it changes right away.', keep: true, fn: () => { d[key] = list[(list.indexOf(d[key]) + 1) % list.length]; this.applySurfaces(); g.audio.sfx('tick'); this.catalogue(p); } });
    const opts = [cyc('wall', WALLS, 'Walls', '🧱'), cyc('floor', FLOORS, 'Floor', '🪵'), cyc('trim', TRIMS, 'Trim', '🎨')];
    FURN_ORDER.forEach((t, i) => {
      const f = FURNITURE[t], n = d.stored[t] || 0;
      opts.push({ label: `${f.icon} ${f.name} · ${n ? `in storage ×${n}` : fmtMoney(f.cost)}`, hint: `${f.colors.length} glazes – press [up] while placing to change it.`, fn: () => { g.dialogue.close(p); if (p.build) { b.idx = i; b.ci = 0; this.makeGhost(p); } } });
    });
    opts.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    const stored = Object.values(d.stored).reduce((a, v) => a + v, 0);
    p.dialog = { kind: 'shop', title: 'Furnish Brightwater', sub: `${d.items.length} pieces · ${stored} in storage · comfort +${this.comfortBonus()} · ${fmtMoney(g.state.funds)}`, text: 'Pick a piece to place, or repaint the room.', sel: Math.min(opts.length - 1, b.idx + 3), options: opts };
  }
  hint(p) {
    const b = p.build, def = this.def(p), n = this.data.stored[FURN_ORDER[b.idx]] || 0;
    const head = b.target ? `<span class="bm-item">✋ ${b.target.def.name}</span> [tool] store · [up] recolour`
      : `<span class="bm-item">${def.icon} ${def.name} · ${n ? 'from storage' : fmtMoney(def.cost)} · ${this.color(p)}</span>${b.why ? ` <span class="bm-why">${b.why}</span>` : ' [act] place'}`;
    return `${head}<small>[swap] change · [left][right] turn · [up] glaze · [down] catalogue & paint · [back] done</small>`;
  }
  update(dt) {
    const anyHome = this.game.players.some((p) => p && p.loc === 'home');
    for (const it of this.items.values()) {
      if (it.pop !== undefined) { it.pop = Math.min(1, it.pop + dt * 4); const t = it.pop - 1; it.obj.scale.setScalar(Math.max(0.01, 1 + 2.7 * t * t * t + 1.7 * t * t)); if (it.pop >= 1) it.pop = undefined; }
      if (anyHome && it.anim) for (const m of it.anim) {
        if (m.userData.swing) m.rotation.z = Math.sin(this.game.time * 2.2) * 0.22;
        if (m.userData.spinY) m.rotation.y += dt * (it.rec.t === 'gramophone' ? (it.playing ? 3.5 : 0) : 0.25);
        if (m.userData.swim && it.fed > 0) { it.fed -= dt; m.position.y = 1.05 + Math.sin(it.fed * 9) * 0.05; m.rotation.y += dt * 9; continue; }
        if (m.userData.swim) { const a = this.game.time * 0.5 + it.rec.id; m.position.x = Math.sin(a) * 0.3; m.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; m.position.y = 0.98 + Math.sin(a * 2.3) * 0.07; }
      }
    }
    // the gramophone keeps playing a soft waltz (one-two-three) while anyone is home
    for (const it of this.items.values()) if (it.playing && anyHome) {
      it.beat = (it.beat || 0) - dt;
      if (it.beat < 0) { const A = this.game.audio, n = (it.bar = ((it.bar || 0) + 1) % 12), root = [0, 0, 5, 7][Math.floor(n / 3) % 4]; it.beat = 0.42;
        A.tone(196 * 2 ** ((root + (n % 3 ? [4, 7][n % 3 - 1] : 0)) / 12), 0.5, { type: 'triangle', vol: n % 3 ? 0.03 : 0.05 }); }
    }
    for (const p of this.game.players) if (p && p.build && p.build.home && (p.menuOpen || p.photo || p.loc !== 'home')) this.close(p);
  }
}
