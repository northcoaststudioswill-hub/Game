// Town projects: a noticeboard outside the Town Hall where the whole valley pools materials and coins to improve
// Wildborough. Anyone can chip in a little at a time; residents add a few things overnight too. When a project is
// fully funded it's built overnight and appears in the world for good, with a lasting perk.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, lathe } from '../gen/geo.js';
import { rng, pick, fmtMoney } from '../core/util.js';
import { icon } from '../ui/icons.js';

export const PROJECTS = {
  gardens: { name: 'Plaza Flower Gardens', icon: '🌷', needs: { wildflower: 10, herb: 6, clay: 6 }, coins: 300, perk: 'Residents warm to you a little faster (+10% friendship).' },
  lamps: { name: 'Harbour Lamps', icon: '🏮', needs: { wood: 10, stone: 6, glowcap: 3 }, coins: 400, perk: 'Lamps along the pier at night, and Tidewater guests tip 10% more.' },
  gazebo: { name: 'Overlook Gazebo', icon: '🛖', needs: { wood: 14, stone: 8, reeds: 6 }, coins: 500, perk: 'A sheltered bench at the Ridge Overlook, and meteor showers come more often.' },
  fountain: { name: 'Fountain Lights', icon: '⛲', needs: { stone: 10, clay: 6, seaglass: 4 }, coins: 600, perk: 'The plaza fountain glows at night, and travellers visit more often.' },
};
export const PROJECT_IDS = Object.keys(PROJECTS);
const BX = 9, BZ = -25;

export class Projects {
  constructor(game) {
    this.game = game; this.built = {};
    const y = game.world.height(BX, BZ), board = createProp('board', {}); board.position.set(BX, y - 0.05, BZ); board.rotation.y = -0.15; game.scene.add(board);
    const hdr = group(board, { p: [0, 2.45, 0.08] }); part(hdr, roundedBox(1.5, 0.3, 0.06, 0.08), M('enamel', 'mustard')); part(hdr, sphere(0.09, 10, 8), M('ceramic', 'coral'), { p: [-0.55, 0, 0.04] }); part(hdr, sphere(0.09, 10, 8), M('ceramic', 'teal'), { p: [0.55, 0, 0.04] });
    for (let i = 0; i < 4; i++) part(board, roundedBox(0.36, 0.42, 0.02, 0.02), M('porcelain', ['cream', 'butter', 'blush', 'mint'][i]), { p: [-0.6 + i * 0.4, 1.6 + (i % 2) * 0.08, 0.08], r: [0, 0, (i - 1.5) * 0.06], cast: false });
    game.world.col.add({ type: 'box', x: BX, z: BZ, hx: 1.1, hz: 0.3, rot: -0.15, y0: y - 1, y1: y + 2.6 });
    game.interactions.add({ id: 'projects', pos: { x: BX + Math.sin(-0.15) * 1.3, y, z: BZ + Math.cos(-0.15) * 1.3 }, r: 2.4, prio: 0.4, label: () => '📋 Town projects board', act: (p) => this.board(p) });
    game.bus.on('newDay', () => this.morning());
  }
  get data() { const st = this.game.state, d = st.projects || (st.projects = {}); d.prog = d.prog || {}; d.done = d.done || {}; d.given = d.given || 0; for (const id of PROJECT_IDS) d.prog[id] = d.prog[id] || { coins: 0 }; return d; }
  isBuilt(id) { const d = this.data; return d.done[id] !== undefined && d.done[id] <= this.game.state.day; }
  funded(id) { const P = PROJECTS[id], pr = this.data.prog[id]; return Object.entries(P.needs).every(([k, n]) => (pr[k] || 0) >= n) && pr.coins >= P.coins; }
  frac(id) { const P = PROJECTS[id], pr = this.data.prog[id]; let a = 0, b = 0; for (const [k, n] of Object.entries(P.needs)) { a += Math.min(n, pr[k] || 0); b += n; } a += Math.min(1, pr.coins / P.coins) * b * 0.5; b += b * 0.5; return a / b; }
  load() { for (const id of PROJECT_IDS) if (this.isBuilt(id)) this.build(id); }
  // ------------------------------------------------------------ the board
  board(p, sel = 0) {
    const g = this.game, d = this.data;
    const opts = PROJECT_IDS.map((id) => { const P = PROJECTS[id], f = Math.round(this.frac(id) * 100), state = this.isBuilt(id) ? '✓ built' : d.done[id] !== undefined ? 'building overnight' : `${f}%`;
      return { label: `${P.icon} ${P.name} · ${state}`, hint: P.perk, fn: () => (d.done[id] !== undefined ? g.toast(p, this.isBuilt(id) ? `${P.icon} Already built – ${P.perk}` : 'The builders start tonight. Come and see it tomorrow!') : this.project(p, id)) }; });
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Town projects', sub: `${PROJECT_IDS.filter((id) => this.isBuilt(id)).length}/${PROJECT_IDS.length} built`, sel, options: opts, text: 'Pin a note, chip in what you can. When a project is fully funded the town builds it overnight. Residents add a little each night too.' };
  }
  project(p, id, sel = 0) {
    const g = this.game, P = PROJECTS[id], pr = this.data.prog[id];
    const have = (k) => (g.kitchen ? g.kitchen.have(p, k) : p.rec.inv[k] || 0);
    const opts = Object.entries(P.needs).map(([k, n]) => { const got = pr[k] || 0, left = Math.max(0, n - got), give = Math.min(left, have(k));
      return { label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} ${got}/${n}${left ? ` · give ${give}` : ' ✓'}`, disabled: !left || !give, hint: left ? `You have ${have(k)}.` : 'Done!', fn: () => { if (g.pantry) g.pantry.take(p, k, give); else p.give(k, -give); pr[k] = got + give; this.gave(p, id, `${give} ${ITEMS[k].name.toLowerCase()}`); this.project(p, id, p.dialog.sel); } }; });
    const cl = P.coins - pr.coins;
    for (const amt of [50, 200]) opts.push({ label: `🪙 Chip in ${fmtMoney(Math.min(amt, Math.max(0, cl)))} · ${fmtMoney(pr.coins)}/${fmtMoney(P.coins)}`, disabled: cl <= 0 || g.state.funds < Math.min(amt, cl), fn: () => { const a = Math.min(amt, cl); g.state.funds -= a; pr.coins += a; this.gave(p, id, fmtMoney(a)); this.project(p, id, p.dialog.sel); } });
    opts.push({ label: '‹ Back', fn: () => this.board(p) });
    p.dialog = { kind: 'shop', title: `${P.icon} ${P.name}`, sub: `${Math.round(this.frac(id) * 100)}% funded`, sel, options: opts, text: `When it's built: ${P.perk}` };
  }
  gave(p, id, what) {
    const g = this.game, d = this.data, P = PROJECTS[id]; d.given++;
    g.audio.sfx('coin', p.pos); g.toast(p, `📋 You gave ${what} to ${P.name}.`);
    if (g.cozy) g.cozy.tick('donate');
    if (this.funded(id) && d.done[id] === undefined) { d.done[id] = g.state.day + 1; g.audio.sfx('discover'); g.banner(null, `${P.icon} ${P.name} is fully funded!`, 'The builders start tonight. Come and see it in the morning.'); g.log && g.log(`${P.name} fully funded – thanks to ${p.name}.`); g.npcs.rememberAll(`${p.name} helped fund the ${P.name}`); }
  }
  morning() {
    const g = this.game, d = this.data, r = rng(g.state.day * 53 + 11);
    for (const id of PROJECT_IDS) {
      if (d.done[id] !== undefined) { if (d.done[id] === g.state.day && !this.built[id]) { this.build(id); g.toast(null, `🎉 Town project complete: ${PROJECTS[id].name}! ${PROJECTS[id].perk}`, 'big'); } continue; }
      // residents chip in a little overnight, once anyone has started
      const P = PROJECTS[id], pr = d.prog[id], started = Object.keys(pr).some((k) => k !== 'coins' && pr[k] > 0) || pr.coins > 0; if (!started) continue;
      const open = Object.entries(P.needs).filter(([k, n]) => (pr[k] || 0) < n); if (!open.length) continue;
      const [k] = open[Math.floor(r() * open.length)]; pr[k] = (pr[k] || 0) + 1;
      if (r() < 0.5) pr.coins = Math.min(P.coins, pr.coins + 20);
      if (this.funded(id)) { d.done[id] = g.state.day + 1; g.toast(null, `${P.icon} The town finished funding ${P.name} – it'll be built tonight.`, 'big'); }
    }
  }
  // ------------------------------------------------------------ what gets built
  build(id) {
    if (this.built[id]) return; this.built[id] = true;
    if (this.game.started && this.data.done[id] === this.game.state.day) this.game.bus.emit('projectBuilt', { id, name: PROJECTS[id] ? PROJECTS[id].name : id });
    const g = this.game, W = g.world, H = (x, z) => W.height(x, z), col = W.col;
    const root = group(g.scene, { name: 'project_' + id });
    if (id === 'gardens') {
      const cols = [['coral', 'butter', 'white'], ['lilac', 'sky', 'white'], ['rose', 'butter', 'coral'], ['mint', 'white', 'lilac']];
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.11, x = 6 + Math.cos(a) * 16.8, z = 10 + Math.sin(a) * 16.8; const hy = H(x, z); if (W.terrain.isRoad(x, z) || col.resolve({ x, z }, 1.3, hy, 1.5, 'world')) continue;
        const f = createProp('flowerbed', { len: 2.2, colors: cols[i % 4] }); f.position.set(x, H(x, z) - 0.05, z); f.rotation.y = -a + Math.PI / 2; root.add(f); col.add({ type: 'box', x, z, hx: 1.1, hz: 0.5, rot: -a + Math.PI / 2, y0: H(x, z) - 1, y1: H(x, z) + 0.32, walkable: true }); }
    } else if (id === 'lamps') {
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const x = 30 + s * 1.3, z = 116 + k * 4.5, l = createProp('lamppost', {}); l.position.set(x, 1.0, z); l.scale.setScalar(0.8); root.add(l); part(root, sphere(0.22, 10, 8), glowM('ember', 'pierlamp'), { p: [x, 1.0 + 3.0, z], cast: false }); }
    } else if (id === 'gazebo') {
      const x = -104, z = -161, y = Math.min(H(x, z), H(x + 2, z), H(x - 2, z), H(x, z + 2), H(x, z - 2));
      const gz = group(root, { p: [x, y, z] });
      part(gz, cyl(2.4, 2.6, 1.4, 8), M('stone', 'stone'), { p: [0, -0.3, 0] }); part(gz, cyl(2.3, 2.3, 0.12, 8), M('wood', 'honey'), { p: [0, 0.42, 0] });
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; part(gz, cyl(0.07, 0.09, 2.5, 8), M('wood', 'rust'), { p: [Math.sin(a) * 2.0, 1.7, Math.cos(a) * 2.0] }); }
      part(gz, lathe([[2.7, 0], [1.6, 0.7], [0.3, 1.4], [0.001, 1.5]], 6, 'gazroof'), M('roof', 'moss'), { p: [0, 2.9, 0] });
      const bench = createProp('bench', { color: 'teal' }); bench.position.set(0, 0.48, -0.9); gz.add(bench);
      col.add({ type: 'circle', x, z, r: 2.3, y0: y - 2, y1: y + 0.48, walkable: true });
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; col.add({ type: 'circle', x: x + Math.sin(a) * 2.0, z: z + Math.cos(a) * 2.0, r: 0.12, y0: y, y1: y + 3 }); }
    } else if (id === 'fountain') {
      const cols = ['coral', 'butter', 'teal', 'lilac', 'mint', 'rose', 'sky', 'mustard'];
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(root, sphere(0.16, 10, 8), glowM(cols[i % cols.length], 'fl' + (i % cols.length)), { p: [6 + Math.cos(a) * 3.55, H(6, 10) + 0.55, 10 + Math.sin(a) * 3.55], cast: false }); }
      part(root, sphere(0.35, 12, 10), glowM('butter', 'fltop'), { p: [6, H(6, 10) + 3.1, 10], cast: false });
    }
  }
  rows() {
    const d = this.data;
    return PROJECT_IDS.map((id, i) => { const P = PROJECTS[id], pr = d.prog[id], f = this.frac(id);
      return { head: i === 0 ? `Town projects · ${PROJECT_IDS.filter((x) => this.isBuilt(x)).length}/${PROJECT_IDS.length} built` : undefined, label: `${P.icon} ${P.name}`, bar: this.isBuilt(id) ? 1 : f, right: this.isBuilt(id) ? '✓ built' : d.done[id] !== undefined ? 'tonight' : `${Math.round(f * 100)}%`,
        sub: this.isBuilt(id) ? P.perk : `${Object.entries(P.needs).map(([k, n]) => `${ITEMS[k].name} ${Math.min(n, pr[k] || 0)}/${n}`).join(' · ')} · ${fmtMoney(pr.coins)}/${fmtMoney(P.coins)} — the board outside the Town Hall` }; });
  }
}
