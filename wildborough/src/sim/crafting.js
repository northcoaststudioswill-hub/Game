// Materials and DIY crafting.
//  • Materials lie about the valley and restock every morning: branches in the forest and meadows (and driftwood on
//    the beach), stones on slopes, beaches and up in the hills, clay in damp ground near the shore, reeds at the water's
//    edge. A soft glint marks each pile. They feed crafting and town projects.
//  • Craft at the workshop workbench, or at a crafting table you place in any house. Recipes turn materials (and a few
//    forage finds) into hand-made furniture that goes straight to that house's storage, and into handy things like
//    bait and animal feed. More recipes unlock as you craft.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { FURNITURE } from './homedecor.js';
import { M } from '../render/materials.js';
import { part, cyl, sphere, cone, roundedBox } from '../gen/geo.js';
import { icon } from '../ui/icons.js';

const CELL = 16, NEAR = 60;
const hash = (i, j, d, k = 0) => { let h = (i * 1640531513 + j * 2654435761 + d * 362437 + k * 2246822519 + 97) | 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const DIY = {
  stumpStool: { needs: { wood: 3 }, at: 0 }, logBench: { needs: { wood: 6 }, at: 0 }, reedBasket: { needs: { reeds: 4 }, at: 0 }, clayPlanter: { needs: { clay: 3, herb: 1 }, at: 0 },
  pebbleRug: { needs: { stone: 5 }, at: 0 }, clayVase: { needs: { clay: 2, wildflower: 1 }, at: 0 },
  bait: { item: 'bait', n: 3, needs: { berries: 1, herb: 1 }, at: 0 }, feed: { item: 'feed', n: 5, needs: { herb: 2 }, at: 0 },
  stoneLantern: { needs: { stone: 4, glowcap: 1 }, at: 3 }, crateShelf: { needs: { wood: 5, stone: 1 }, at: 3 },
  driftwoodArt: { needs: { wood: 2, seashell: 2 }, at: 6 }, reedScreen: { needs: { reeds: 6, wood: 2 }, at: 6 },
};
const VERB = { wood: 'Gather branches', stone: 'Pick up stones', clay: 'Dig some clay', reeds: 'Cut reeds' };

function proto(kind) {
  const g = new THREE.Group();
  if (kind === 'wood') { for (const [x, z, r] of [[0, 0, 0.3], [0.08, 0.12, -0.5], [-0.05, -0.1, 1.2]]) part(g, cyl(0.04, 0.05, 0.75, 6), M('wood', x ? 'clay' : 'rust'), { p: [x, 0.05, z], r: [0, r, Math.PI / 2] }); part(g, sphere(0.06, 6, 5), M('vegetation', 'fern'), { p: [0.2, 0.06, 0.05], s: [1, 0.5, 1] }); }
  else if (kind === 'stone') { for (const [x, z, s] of [[0, 0, 1], [0.18, 0.08, 0.7], [-0.14, 0.1, 0.55]]) part(g, sphere(0.14 * s, 10, 8), M('stone', s > 0.9 ? 'stone' : 'slate'), { p: [x, 0.07 * s, z], s: [1.2, 0.7, 1] }); }
  else if (kind === 'clay') { part(g, sphere(0.3, 12, 8), M('ceramic', '#8A5A3A'), { p: [0, -0.02, 0], s: [1.2, 0.15, 1] }); for (const [x, z] of [[0, 0], [0.12, 0.06], [-0.08, 0.1]]) part(g, sphere(0.09, 8, 6), M('ceramic', '#B5674A'), { p: [x, 0.05, z], s: [1, 0.7, 1] }); }
  else { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.04 + (i % 3) * 0.04; part(g, cone(0.02, 0.8 + (i % 3) * 0.2, 4), M('vegetation', i % 2 ? 'sand' : 'fern'), { p: [Math.cos(a) * r, 0.4, Math.sin(a) * r], r: [Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15] }); if (i % 3 === 0) part(g, cyl(0.025, 0.025, 0.12, 5), M('wood', 'rust'), { p: [Math.cos(a) * r, 0.85 + (i % 3) * 0.2, Math.sin(a) * r] }); } }
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

export class Crafting {
  constructor(game) {
    this.game = game; this.root = new THREE.Group(); this.root.name = 'materials'; game.scene.add(this.root);
    this.live = new Map(); this.protos = {}; this.scanT = 0; this.t = 0;
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.3, 'rgba(232,210,170,.7)'); gr.addColorStop(1, 'rgba(232,210,170,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.glintM = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.8 });
    const ws = game.interiors.get('workshop');
    if (ws) game.interactions.add({ id: 'ws_craft', loc: 'workshop', pos: () => { const s = ws.spot('bench'); return s ? { x: s.x + 1.4, y: 0, z: s.z } : null; }, r: 1.6, prio: 0.35, label: () => '🔨 Craft at the workbench (DIY)', act: (p) => this.open(p) });
  }
  get st() { const s = this.game.state, f = s.mats || (s.mats = { day: s.day, picked: {}, crafted: 0, made: {} }); if (f.day !== s.day) { f.day = s.day; f.picked = {}; } return f; }
  // ------------------------------------------------------------ materials in the world
  kindAt(x, z, roll) {
    const w = this.game.world, h = w.height(x, z);
    if (h < 0.1 || w.terrain.isRoad(x, z) || Math.hypot(x - 6, z - 10) < 24 || Math.hypot(x - 118, z - 50) < 14 || Math.hypot(x - 56, z - 72) < 36) return null;
    const n = w.terrain.normal(x, z, this._n || (this._n = new THREE.Vector3()));
    if (h < 1.3) return roll < 0.35 ? 'reeds' : roll < 0.7 ? 'wood' : 'stone';
    if (h < 3.2) return roll < 0.45 ? 'clay' : roll < 0.7 ? 'reeds' : 'stone';
    if (n.y < 0.9 || h > 20) return roll < 0.75 ? 'stone' : 'wood';
    if (x > 70 && z < 30) return roll < 0.8 ? 'wood' : 'stone';
    return roll < 0.55 ? 'wood' : roll < 0.85 ? 'stone' : 'clay';
  }
  spawnAt(i, j, day) {
    if (hash(i, j, day) > 0.15) return null;
    const x = (i + 0.2 + hash(i, j, day, 1) * 0.6) * CELL, z = (j + 0.2 + hash(i, j, day, 2) * 0.6) * CELL;
    const kind = this.kindAt(x, z, hash(i, j, day, 3)); if (!kind) return null;
    const w = this.game.world; if (w.ground && w.ground.blocked && w.ground.blocked(x, z)) return null;
    const q = { x, z }; if (w.col && w.col.resolve(q, 0.5, w.height(x, z), 1.7, 'world')) return null; // reachable spots only
    return { kind, x, z };
  }
  update(dt) {
    const g = this.game; this.t += dt; this.scanT -= dt;
    const viewers = g.players.filter((p) => p && p.loc === 'world');
    if (this.day !== this.st.day) { this.day = this.st.day; for (const [k, it] of [...this.live]) this.drop(k, it); }
    if (this.scanT <= 0) { this.scanT = 0.6; this.scan(viewers); }
    for (const it of this.live.values()) if (it) { const tw = 0.5 + 0.5 * Math.sin(this.t * 2.3 + it.x); it.glint.material.opacity = 0.35 + tw * 0.45; it.glint.position.y = it.y + 0.9 + Math.sin(this.t * 1.7 + it.z) * 0.08; }
    this.root.visible = viewers.length > 0;
  }
  scan(viewers) {
    const st = this.st, want = new Set();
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
    const g = this.game, pr = this.protos[s.kind] || (this.protos[s.kind] = proto(s.kind)), obj = pr.clone(), y = g.world.height(s.x, s.z) - 0.02;
    obj.position.set(s.x, y, s.z); obj.rotation.y = (s.x * 7 + s.z) % 6.28; obj.scale.setScalar(1.3); this.root.add(obj);
    const glint = new THREE.Sprite(this.glintM.clone()); glint.scale.setScalar(0.55); glint.position.set(s.x, y + 0.9, s.z); this.root.add(glint);
    const it = { key, ...s, y, obj, glint }; this.live.set(key, it);
    g.interactions.add({ id: 'mat_' + key, pos: { x: s.x, y, z: s.z }, r: 1.8, label: (p) => (p.carry ? null : `${VERB[s.kind]}`), act: (p) => this.pick(p, key) });
  }
  drop(key, it) { if (it) { this.root.remove(it.obj); this.root.remove(it.glint); it.glint.material.dispose(); this.game.interactions.remove('mat_' + key); } this.live.delete(key); }
  pick(p, key) {
    const g = this.game, it = this.live.get(key); if (!it) return;
    this.st.picked[key] = 1; this.drop(key, it); this.live.set(key, null);
    const n = 2 + (Math.random() < 0.35 ? 1 : 0) + (g.skills && g.skills.has(p, 'bounty') && Math.random() < 0.3 ? 1 : 0);
    p.give(it.kind, n); g.audio.sfx('pickup', p.pos);
    // the right tool for the material: a hatchet for fallen wood, a hammer for stone, the spade for clay, bare hands for reeds
    p.yaw = Math.atan2(it.x - p.pos.x, it.z - p.pos.z);
    const tool = { wood: 'hatchet', stone: 'hammer', clay: 'spade' }[it.kind];
    if (tool) { p.holdFor(tool, 0.8); p.anim.play('tool', 0.7); } else p.anim.play('interact', 0.6);
    if (g.toys && g.toys.sparks) for (let k = 0; k < 10; k++) g.toys.sparks.emit(it.x, it.y + 0.25, it.z, (Math.random() - 0.5) * 2.4, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 2.4, 0.5, it.kind === 'reeds' ? 'sage' : it.kind === 'clay' ? 'terracotta' : 'butter', 5, 0.6);
    p.rec.xp.forager = (p.rec.xp.forager || 0) + 1;
    const st = this.st; st.found = st.found || {};
    if (!st.found[it.kind]) { st.found[it.kind] = true; g.banner(p, `Found: ${ITEMS[it.kind].name}`, `${ITEMS[it.kind].desc} Craft with it at the workshop workbench.`); }
    else g.toast(p, `+${n} ${ITEMS[it.kind].name}`);
    g.bus.emit('forage', { p, kind: it.kind });
  }
  // ------------------------------------------------------------ crafting
  have(p, k) { return this.game.kitchen ? this.game.kitchen.have(p, k) : p.rec.inv[k] || 0; }
  known() { const n = this.st.crafted || 0; return Object.keys(DIY).filter((k) => DIY[k].at <= n); }
  open(p, sel = 0) {
    const g = this.game, st = this.st, known = this.known(), nextAt = Object.values(DIY).map((r) => r.at).filter((a) => a > (st.crafted || 0)).sort((a, b) => a - b)[0];
    const dest = g.houses && g.houses.decorAt(p.loc) && g.houses.owns(p.loc) ? p.loc : 'home';
    const opts = known.map((k) => {
      const R = DIY[k], F = FURNITURE[k], name = R.item ? `${R.n}× ${ITEMS[R.item].name}` : F.name, ic = R.item ? icon(ITEMS[R.item].icon, 18) : F.icon;
      const ok = Object.entries(R.needs).every(([m, n]) => this.have(p, m) >= n);
      const need = Object.entries(R.needs).map(([m, n]) => `${this.have(p, m) >= n ? '' : '<s>'}${n} ${ITEMS[m].name.toLowerCase()}${this.have(p, m) >= n ? '' : '</s>'}`).join(', ');
      return { label: `${ic} ${name} <em>${need}</em>`, disabled: !ok, hint: R.item ? 'Goes into your pack.' : `Goes to ${g.houses ? g.houses.name(dest) : 'Brightwater'}'s storage – place it from the decorate menu.${st.made && st.made[k] ? ` Made ×${st.made[k]}.` : ''}`, fn: () => this.craft(p, k, dest) };
    });
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    const mats = ['wood', 'stone', 'clay', 'reeds'].map((m) => `${ITEMS[m].name} ${this.have(p, m)}`).join(' · ');
    p.dialog = { kind: 'shop', title: 'Workbench', sub: `DIY · ${st.crafted || 0} crafted`, sel, options: opts, text: `${mats}. ${nextAt !== undefined ? `Craft ${nextAt - (st.crafted || 0)} more to learn new recipes.` : 'You know every recipe.'} Materials glint on the ground all over the valley and restock each morning.` };
  }
  craft(p, k, dest) {
    const g = this.game, R = DIY[k], st = this.st;
    if (!Object.entries(R.needs).every(([m, n]) => this.have(p, m) >= n)) return;
    for (const [m, n] of Object.entries(R.needs)) { if (g.pantry) g.pantry.take(p, m, n); else p.give(m, -n); }
    if (g.skills && g.skills.has(p, 'spare') && Math.random() < 1 / 3) { const [m] = Object.keys(R.needs); p.give(m, 1); g.toast(p, `🧵 Waste not: one ${ITEMS[m] ? ITEMS[m].name : m} saved.`); }
    const before = this.known().length;
    st.crafted = (st.crafted || 0) + 1; st.made = st.made || {}; st.made[k] = (st.made[k] || 0) + 1;
    if (R.item) p.give(R.item, R.n);
    else { const dec = g.houses ? g.houses.decorAt(dest) : g.homeDecor; dec.data.stored[k] = (dec.data.stored[k] || 0) + 1; }
    p.holdFor('hammer', 1.9); p.anim.play('hammer', 1.7); g.audio.sfx('build', p.pos); p.rec.xp.builder = (p.rec.xp.builder || 0) + 2;
    g.toast(p, `🔨 Made ${R.item ? `${R.n}× ${ITEMS[R.item].name}` : `a ${FURNITURE[k].name.toLowerCase()} – it's in storage`}.`);
    if (this.known().length > before) { g.audio.sfx('discover'); g.toast(p, `📜 New recipes: ${this.known().slice(before).map((x) => (DIY[x].item ? ITEMS[DIY[x].item].name : FURNITURE[x].name)).join(', ')}!`, 'big'); }
    if (g.cozy) g.cozy.tick('craft');
    this.open(p, p.dialog ? p.dialog.sel : 0);
  }
}
