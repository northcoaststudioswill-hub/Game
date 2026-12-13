// Foraging: wild things to gather all over the valley, restocked every morning. What grows depends on the ground:
// shells and sea glass on beaches, puffcaps (and glowcaps after dark) in the eastern forest, mint and wildflowers in the
// meadows, Driftwing feathers on the high cliffs. Spawns are hashed per 12 m cell and day, so both players see the
// same finds and a picked spot stays empty until tomorrow. A soft glint above each one makes them findable.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { dateOf } from './calendar.js';
import { M, glowM } from '../render/materials.js';
import { part, group, cyl, sphere, cone, roundedBox } from '../gen/geo.js';

const CELL = 12, NEAR = 56;
const hash = (i, j, d, k = 0) => { let h = (i * 374761393 + j * 668265263 + d * 2246822519 + k * 3266489917) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

function makeProto(kind) {
  const g = new THREE.Group();
  if (kind === 'mushroom' || kind === 'glowcap') {
    const capM = kind === 'glowcap' ? glowM('lagoon', 'glowcap') : M('ceramic', 'clay'), stem = M('porcelain', 'cream');
    for (const [x, z, s] of [[0, 0, 1], [0.16, 0.08, 0.7], [-0.12, 0.12, 0.55]]) {
      part(g, cyl(0.035 * s, 0.045 * s, 0.16 * s, 8), stem, { p: [x, 0.08 * s, z] });
      part(g, sphere(0.11 * s, 12, 8), capM, { p: [x, 0.16 * s, z], s: [1, 0.62, 1] });
      if (kind === 'mushroom') part(g, sphere(0.022 * s, 6, 4), M('porcelain', 'cream'), { p: [x + 0.04 * s, 0.215 * s, z], cast: false });
    }
  } else if (kind === 'herb') {
    for (let i = 0; i < 7; i++) { const a = i * 2.4; part(g, cone(0.05, 0.32, 5), M('vegetation', i % 2 ? 'fern' : 'sage'), { p: [Math.cos(a) * 0.07, 0.15, Math.sin(a) * 0.07], r: [Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35] }); }
  } else if (kind === 'wildflower') {
    const cols = ['blush', 'butter', 'lilac', 'white', 'coral'];
    for (let i = 0; i < 6; i++) { const a = i * 1.9, r = 0.05 + (i % 3) * 0.04, h = 0.22 + (i % 3) * 0.06; part(g, cyl(0.008, 0.008, h, 4), M('vegetation', 'fern'), { p: [Math.cos(a) * r, h / 2, Math.sin(a) * r], cast: false }); part(g, sphere(0.045, 8, 6), M('ceramic', cols[i % 5]), { p: [Math.cos(a) * r, h, Math.sin(a) * r], s: [1, 0.55, 1] }); }
  } else if (kind === 'seashell') {
    part(g, cone(0.1, 0.2, 10), M('porcelain', 'cream'), { p: [0, 0.05, 0], r: [Math.PI / 2 - 0.2, 0, 0.3] });
    part(g, sphere(0.09, 10, 8), M('ceramic', 'blush'), { p: [0.02, 0.05, 0.05], s: [1, 0.6, 1] });
  } else if (kind === 'seaglass') {
    part(g, roundedBox(0.14, 0.05, 0.1, 0.03), M('glowGlass', 'mint', 'seaglass'), { p: [0, 0.03, 0], r: [0, 0.6, 0] });
    part(g, roundedBox(0.08, 0.04, 0.07, 0.02), M('glowGlass', 'sky', 'seaglass'), { p: [0.1, 0.025, 0.06], r: [0, -0.4, 0] });
  } else if (kind === 'blossom') {
    part(g, cyl(0.012, 0.016, 0.34, 5), M('wood', 'rust'), { p: [0, 0.17, 0], r: [0.2, 0, 0.1] });
    for (let i = 0; i < 7; i++) { const a = i * 2.1, y = 0.12 + i * 0.035; part(g, sphere(0.05, 8, 6), M('ceramic', i % 3 ? 'blush' : 'white'), { p: [Math.cos(a) * 0.06, y, Math.sin(a) * 0.06] }); }
  } else if (kind === 'pearl') {
    part(g, cone(0.12, 0.08, 10), M('porcelain', 'sand'), { p: [0, 0.03, 0], r: [Math.PI, 0, 0] });
    part(g, sphere(0.05, 12, 10), M('ceramic', 'white'), { p: [0, 0.07, 0] });
  } else if (kind === 'chestnut') {
    for (const [x, z] of [[0, 0], [0.1, 0.05], [-0.07, 0.08]]) { part(g, sphere(0.06, 10, 8), M('ceramic', '#6B4128'), { p: [x, 0.05, z], s: [1, 0.85, 1] }); part(g, sphere(0.03, 6, 4), M('porcelain', 'sand'), { p: [x, 0.1, z], cast: false }); }
    part(g, sphere(0.09, 8, 6), M('vegetation', 'fern'), { p: [0.04, 0.04, -0.1], s: [1, 0.6, 1] });
  } else if (kind === 'frostberry') {
    for (let i = 0; i < 5; i++) part(g, cone(0.05, 0.22, 5), M('vegetation', 'pine'), { p: [Math.cos(i * 1.3) * 0.06, 0.1, Math.sin(i * 1.3) * 0.06], r: [Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4] });
    for (let i = 0; i < 6; i++) part(g, sphere(0.035, 8, 6), M('ceramic', '#B8D4E8'), { p: [Math.cos(i * 1.7) * 0.09, 0.16 + (i % 2) * 0.04, Math.sin(i * 1.7) * 0.09] });
  } else if (kind === 'feather') {
    part(g, sphere(0.16, 10, 6), M('porcelain', 'sky'), { p: [0, 0.03, 0], s: [0.35, 0.08, 1], r: [0, 0.5, 0] });
    part(g, cyl(0.008, 0.008, 0.36, 4), M('porcelain', 'white'), { p: [0, 0.045, 0], r: [Math.PI / 2, 0, 0.5] });
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

export class Forage {
  constructor(game) {
    this.game = game; this.root = new THREE.Group(); this.root.name = 'forage'; game.scene.add(this.root);
    this.live = new Map(); this.protos = {}; this.scanT = 0; this.t = 0;
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,245,1)'); gr.addColorStop(0.25, 'rgba(255,244,200,.85)'); gr.addColorStop(0.6, 'rgba(255,232,170,.25)'); gr.addColorStop(1, 'rgba(255,232,170,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.glintM = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.9 });
  }
  get st() { const s = this.game.state; const f = s.forage || (s.forage = { day: s.day, picked: {}, found: {}, total: 0 }); if (f.day !== s.day) { f.day = s.day; f.picked = {}; } return f; }
  /** What grows at (x,z) today, or null. */
  kindAt(x, z, roll, rare) {
    const g = this.game, w = g.world, h = w.height(x, z), hr = g.state.hour, night = hr >= 19 || hr < 5;
    if (h < 0.15) return null;
    if (Math.hypot(x - 6, z - 10) < 28 || Math.hypot(x - 118, z - 50) < 12) return null; // keep the plaza and the porch tidy
    if (w.terrain.isRoad(x, z)) return null;
    const season = dateOf(g.state.day).month; // seasonal finds: blossom, pearls, chestnuts, frostberries
    if (h < 1.7) { if (season === 1 && rare > 0.86) return 'pearl'; return rare < (g.skills && g.skills.any('nightcap') ? 0.3 : 0.15) ? 'seaglass' : 'seashell'; }
    if (x > 70 && z < 30 && x < 240 && h < 24) { if (season === 2 && roll < 0.4) return 'chestnut'; return (night || (g.skills && g.skills.any('nightcap'))) && rare < 0.3 ? 'glowcap' : 'mushroom'; }
    if (h > 24) return 'feather';
    if (season === 0 && roll > 0.7) return 'blossom';
    if (season === 2 && roll > 0.75) return 'chestnut';
    if (season === 3) return roll < 0.4 ? 'herb' : roll < 0.75 ? 'frostberry' : 'wildflower';
    return roll < 0.55 ? 'herb' : 'wildflower';
  }
  spawnAt(i, j, day) {
    const g = this.game, keen = g.skills && g.skills.any('keenEye');
    if (hash(i, j, day) > (keen ? 0.24 : 0.16)) return null;
    const x = (i + 0.15 + hash(i, j, day, 1) * 0.7) * CELL, z = (j + 0.15 + hash(i, j, day, 2) * 0.7) * CELL;
    const kind = this.kindAt(x, z, hash(i, j, day, 3), hash(i, j, day, 4)); if (!kind) return null;
    const w = g.world; if (w.ground && w.ground.blocked && w.ground.blocked(x, z)) return null;
    const n = w.terrain.normal(x, z, this._n || (this._n = new THREE.Vector3())); if (n.y < 0.78) return null;
    const q = { x, z }; if (w.col && w.col.resolve(q, 0.7, w.height(x, z), 1.7, 'world')) return null; // never inside a house, fence or rock
    return { kind, x, z };
  }
  update(dt) {
    const g = this.game; this.t += dt; this.scanT -= dt;
    const viewers = g.players.filter((p) => p && p.loc === 'world');
    if (this.day !== this.st.day) { this.day = this.st.day; for (const [k, it] of [...this.live]) this.drop(k, it); }
    if (this.scanT <= 0) { this.scanT = 0.5; this.scan(viewers); }
    for (const it of this.live.values()) if (it) { it.glint.position.y = it.y + 0.75 + Math.sin(this.t * 2 + it.x) * 0.1; const tw = 0.5 + 0.5 * Math.sin(this.t * 3.1 + it.z); it.glint.material.opacity = 0.45 + tw * 0.5; it.glint.scale.setScalar(0.45 + tw * 0.3); }
    this.root.visible = viewers.length > 0;
  }
  scan(viewers) {
    const g = this.game, st = this.st, want = new Set();
    for (const p of viewers) {
      const i0 = Math.floor((p.pos.x - NEAR) / CELL), i1 = Math.floor((p.pos.x + NEAR) / CELL), j0 = Math.floor((p.pos.z - NEAR) / CELL), j1 = Math.floor((p.pos.z + NEAR) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const key = i + ',' + j; if (want.has(key) || st.picked[key]) continue;
        if (Math.hypot((i + 0.5) * CELL - p.pos.x, (j + 0.5) * CELL - p.pos.z) > NEAR) continue;
        want.add(key);
        if (!this.live.has(key)) { const s = this.spawnAt(i, j, st.day); if (s) this.add(key, s); else this.live.set(key, null); }
      }
    }
    for (const [key, it] of this.live) if (!want.has(key)) this.drop(key, it);
  }
  add(key, s) {
    const g = this.game, proto = this.protos[s.kind] || (this.protos[s.kind] = makeProto(s.kind));
    const obj = proto.clone(); const y = g.world.height(s.x, s.z) - 0.01;
    obj.position.set(s.x, y, s.z); obj.scale.setScalar(s.kind === 'herb' || s.kind === 'wildflower' || s.kind === 'mushroom' || s.kind === 'glowcap' || s.kind === 'blossom' || s.kind === 'chestnut' || s.kind === 'frostberry' ? 1.6 : 1.3); obj.rotation.y = (s.x * 7 + s.z * 3) % 6.28; this.root.add(obj);
    const glint = new THREE.Sprite(this.glintM.clone()); glint.scale.setScalar(0.6); glint.position.set(s.x, y + 0.75, s.z); this.root.add(glint);
    const it = { key, ...s, y, obj, glint };
    this.live.set(key, it);
    g.interactions.add({ id: 'forage_' + key, pos: { x: s.x, y, z: s.z }, r: 1.7, label: (p) => (p.carry ? null : `Gather ${ITEMS[s.kind].name}`), act: (p) => this.pick(p, key) });
  }
  drop(key, it) {
    if (it) { this.root.remove(it.obj); this.root.remove(it.glint); it.glint.material.dispose(); this.game.interactions.remove('forage_' + key); }
    this.live.delete(key);
  }
  pick(p, key) {
    const g = this.game, it = this.live.get(key); if (!it) return;
    const st = this.st; st.picked[key] = 1;
    this.drop(key, it); this.live.set(key, null);
    let n = 1; if (g.skills && g.skills.has(p, 'bounty') && Math.random() < 0.25) n = 2;
    if (g.kitchen && g.kitchen.has(p, 'lucky') && Math.random() < 0.5) n++;
    p.give(it.kind, n);
    const rare = it.kind === 'glowcap' || it.kind === 'seaglass' || it.kind === 'feather' || it.kind === 'pearl';
    p.rec.xp.forager = (p.rec.xp.forager || 0) + (rare ? 3 : 1);
    st.total = (st.total || 0) + n;
    p.anim.play('interact', 0.6); g.audio.sfx('pickup', p.pos);
    const first = !st.found[it.kind]; st.found[it.kind] = (st.found[it.kind] || 0) + n;
    if (first) { g.banner(p, `Found: ${ITEMS[it.kind].name}`, ITEMS[it.kind].desc); p.rec.journal.unshift({ day: g.state.day, text: `Gathered my first ${ITEMS[it.kind].name}.` }); }
    else g.toast(p, `+${n} ${ITEMS[it.kind].name}${n > 1 ? ' (bountiful!)' : ''}`);
    g.bus.emit('forage', { p, kind: it.kind });
  }
}
