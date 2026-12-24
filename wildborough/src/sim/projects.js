// Town projects: a noticeboard outside the Town Hall where the whole valley pools materials and coins to improve
// Wildborough. Anyone can chip in a little at a time; residents add a few things overnight too. When a project is
// fully funded it's built overnight and appears in the world for good, with a lasting perk.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { createProp, mergeProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, lathe, torus } from '../gen/geo.js';
import { rng, pick, fmtMoney } from '../core/util.js';
import { icon } from '../ui/icons.js';
import { festivalOn } from './festivals.js';
import { createTree } from '../gen/nature.js';

export const PROJECTS = {
  gardens: { name: 'Plaza Flower Gardens', icon: '🌷', needs: { wildflower: 10, herb: 6, clay: 6 }, coins: 300, perk: 'Residents warm to you a little faster (+10% friendship).' },
  lamps: { name: 'Harbour Lamps', icon: '🏮', needs: { wood: 10, stone: 6, glowcap: 3 }, coins: 400, perk: 'Lamps along the pier at night, and Tidewater guests tip 10% more.' },
  gazebo: { name: 'Overlook Gazebo', icon: '🛖', needs: { wood: 14, stone: 8, reeds: 6 }, coins: 500, perk: 'A sheltered bench at the Ridge Overlook, and meteor showers come more often.' },
  promenade: { name: 'Seafront Promenade', icon: '🌊', grand: true, needs: { wood: 30, stone: 24, seaglass: 8 }, coins: 2500, perk: 'Benches, lamps and bunting all along the beach, lit up at night.' },
  clocktower: { name: 'Plaza Clock Tower', icon: '🕰️', grand: true, needs: { stone: 30, clay: 12, wood: 16 }, coins: 4000, perk: 'A clock tower that chimes the hours, and one more resident request each day.' },
  fountain: { name: 'Fountain Lights', icon: '⛲', needs: { stone: 10, clay: 6, seaglass: 4 }, coins: 600, perk: 'The plaza fountain glows at night, and travellers visit more often.' },
  orchard: { name: 'Community Orchard', icon: '🍎', needs: { wood: 8, berries: 10, clay: 6 }, coins: 450, perk: 'Fruit trees by the west meadow road. Each of you can pick a basket every day, and a bit more if you pick together.' },
  treehouse: { name: 'Forest Lookout', icon: '🌳', needs: { wood: 20, reeds: 8, stone: 6 }, coins: 700, perk: 'A treehouse in the east woods with stairs up and a bench for two at the top.' },
};
export const PROJECT_IDS = Object.keys(PROJECTS);
const SPONSOR = 800;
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
  open(id) { return !PROJECTS[id].grand || (this.game.standing && this.game.standing.level() >= 4); }
  nextFestival() { const day = this.game.state.day; for (let k = 0; k < 130; k++) { const f = festivalOn(day + k); if (f && (k > 0 || this.game.state.hour < 9)) return { day: day + k, f }; } return null; }
  /** Festival-day morning: a sponsored festival gets your name on it. */
  sponsored() {
    const g = this.game, d = this.data; if (d.sponsor !== g.state.day || d.sponsorDone === g.state.day) return; d.sponsorDone = g.state.day; d.sponsored = (d.sponsored || 0) + 1;
    const f = festivalOn(g.state.day); if (!f) return;
    g.banner(null, `🎪 The ${f.name} – sponsored by Brightwater`, 'Banners with your name on, a bigger spread, and every resident in a good mood.');
    for (const n of g.npcs.list) for (const q of g.players) if (q) g.npcs.befriend(n.id, q.slot, 0.4);
    g.npcs.rememberAll(`the Brightwater lot paid for the ${f.name} this year – very generous`, () => Math.random() < 0.7);
    if (g.standing) g.standing.add(10, `sponsoring the ${f.name}`);
    if (g.chronicle) g.chronicle.note('🎪', `Brightwater sponsored the ${f.name}.`);
  }
  isBuilt(id) { const d = this.data; return d.done[id] !== undefined && d.done[id] <= this.game.state.day; }
  funded(id) { const P = PROJECTS[id], pr = this.data.prog[id]; return Object.entries(P.needs).every(([k, n]) => (pr[k] || 0) >= n) && pr.coins >= P.coins; }
  frac(id) { const P = PROJECTS[id], pr = this.data.prog[id]; let a = 0, b = 0; for (const [k, n] of Object.entries(P.needs)) { a += Math.min(n, pr[k] || 0); b += n; } a += Math.min(1, pr.coins / P.coins) * b * 0.5; b += b * 0.5; return a / b; }
  load() { for (const id of PROJECT_IDS) if (this.isBuilt(id)) { if (this.game.raising && this.game.raising.resume(id)) continue; this.build(id); } }
  raisingToday(id) { const R = this.game.state.raising; return !!(R && R.id === id && !R.done && R.day === this.game.state.day && !this.built[id]); }
  // ------------------------------------------------------------ the board
  board(p, sel = 0) {
    const g = this.game, d = this.data;
    const opts = PROJECT_IDS.map((id) => { const P = PROJECTS[id], f = Math.round(this.frac(id) * 100), state = this.raisingToday(id) ? 'raising today' : this.isBuilt(id) ? '✓ built' : d.done[id] !== undefined ? 'raising day tomorrow' : `${f}%`;
      if (P.grand && !this.open(id)) return { label: `🔒 ${P.icon} ${P.name}`, disabled: true, hint: `A grand project – the town will only trust you with it once you're a Town Favourite. ${P.perk}`, fn: () => {} };
      return { label: `${P.icon} ${P.name} · ${state}`, hint: P.perk, fn: () => (d.done[id] !== undefined ? g.toast(p, this.raisingToday(id) ? '🔨 It\'s raising day! Grab a hammer at the work yard right here.' : this.isBuilt(id) ? `${P.icon} Already built – ${P.perk}` : 'Raising day is tomorrow, right here. Come and lend a hand!') : this.project(p, id)) }; });
    const fd = this.nextFestival();
    if (fd && g.standing && g.standing.level() >= 4) { const sp = d.sponsor === fd.day; opts.push({ label: sp ? `🎪 You're sponsoring the ${fd.f.name} ✓` : `🎪 Sponsor the ${fd.f.name} · ${fmtMoney(SPONSOR)}`, disabled: sp || g.state.funds < SPONSOR, hint: 'Your name on the banners, a bigger spread for everyone, and the whole town remembers who paid for it.', fn: () => { g.state.funds -= SPONSOR; d.sponsor = fd.day; g.audio.sfx('coin'); g.toast(p, `🎪 Brightwater is sponsoring the ${fd.f.name}. The banners go up on the day.`, 'big'); this.board(p, p.dialog.sel); } }); }
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Town projects', sub: `${PROJECT_IDS.filter((id) => this.isBuilt(id)).length}/${PROJECT_IDS.length} built`, sel, options: opts, text: 'Pin a note, chip in what you can. When a project is fully funded, the next day is raising day: the town builds it together, and you can lend a hand. Residents add a little each night too.' };
  }
  project(p, id, sel = 0) {
    const g = this.game, P = PROJECTS[id], pr = this.data.prog[id];
    const have = (k) => (g.kitchen ? g.kitchen.have(p, k) : p.rec.inv[k] || 0);
    const opts = Object.entries(P.needs).map(([k, n]) => { const got = pr[k] || 0, left = Math.max(0, n - got), give = Math.min(left, have(k));
      return { label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} ${got}/${n}${left ? ` · give ${give}` : ' ✓'}`, disabled: !left || !give, hint: left ? `You have ${have(k)}.` : 'Done!', fn: () => { if (g.pantry) g.pantry.take(p, k, give); else p.give(k, -give); pr[k] = got + give; this.gave(p, id, `${give} ${ITEMS[k].name.toLowerCase()}`); this.project(p, id, p.dialog.sel); } }; });
    const cl = P.coins - pr.coins;
    for (const amt of P.grand ? [50, 200, 1000] : [50, 200]) opts.push({ label: `🪙 Chip in ${fmtMoney(Math.min(amt, Math.max(0, cl)))} · ${fmtMoney(pr.coins)}/${fmtMoney(P.coins)}`, disabled: cl <= 0 || g.state.funds < Math.min(amt, cl), fn: () => { const a = Math.min(amt, cl); g.state.funds -= a; pr.coins += a; this.gave(p, id, fmtMoney(a)); this.project(p, id, p.dialog.sel); } });
    opts.push({ label: '‹ Back', fn: () => this.board(p) });
    p.dialog = { kind: 'shop', title: `${P.icon} ${P.name}`, sub: `${Math.round(this.frac(id) * 100)}% funded`, sel, options: opts, text: `When it's built: ${P.perk}` };
  }
  gave(p, id, what) {
    const g = this.game, d = this.data, P = PROJECTS[id]; d.given++;
    g.audio.sfx('coin', p.pos); g.toast(p, `📋 You gave ${what} to ${P.name}.`);
    if (g.cozy) g.cozy.tick('donate');
    if (this.funded(id) && d.done[id] === undefined) { d.done[id] = g.state.day + 1; g.audio.sfx('discover'); g.banner(null, `${P.icon} ${P.name} is fully funded!`, 'Raising day is tomorrow at the Town Hall. Come and lend a hand.'); g.log && g.log(`${P.name} fully funded – thanks to ${p.name}.`); g.npcs.rememberAll(`${p.name} helped fund the ${P.name}`); }
  }
  morning() {
    const g = this.game, d = this.data, r = rng(g.state.day * 53 + 11);
    this.sponsored();
    for (const id of PROJECT_IDS) {
      if (d.done[id] !== undefined) { if (d.done[id] === g.state.day && !this.built[id]) { if (g.raising && g.raising.start(id)) continue; this.build(id); g.toast(null, `🎉 Town project complete: ${PROJECTS[id].name}! ${PROJECTS[id].perk}`, 'big'); } continue; }
      // residents chip in a little overnight, once anyone has started
      const P = PROJECTS[id], pr = d.prog[id], started = Object.keys(pr).some((k) => k !== 'coins' && pr[k] > 0) || pr.coins > 0; if (!started) continue;
      const open = Object.entries(P.needs).filter(([k, n]) => (pr[k] || 0) < n); if (!open.length) continue;
      const [k] = open[Math.floor(r() * open.length)]; pr[k] = (pr[k] || 0) + 1;
      if (r() < 0.5) pr.coins = Math.min(P.coins, pr.coins + 20);
      if (this.funded(id)) { d.done[id] = g.state.day + 1; g.toast(null, `${P.icon} The town finished funding ${P.name}. Raising day is tomorrow at the Town Hall.`, 'big'); }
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
      const x = -98, z = -166.5, y = Math.min(H(x, z), H(x + 2, z), H(x - 2, z), H(x, z + 2), H(x, z - 2));
      const gz = group(root, { p: [x, y, z] });
      part(gz, cyl(2.4, 2.6, 1.4, 8), M('stone', 'stone'), { p: [0, -0.3, 0] }); part(gz, cyl(2.3, 2.3, 0.12, 8), M('wood', 'honey'), { p: [0, 0.42, 0] });
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; part(gz, cyl(0.07, 0.09, 2.5, 8), M('wood', 'rust'), { p: [Math.sin(a) * 2.0, 1.7, Math.cos(a) * 2.0] }); }
      part(gz, lathe([[2.7, 0], [1.6, 0.7], [0.3, 1.4], [0.001, 1.5]], 6, 'gazroof'), M('roof', 'moss'), { p: [0, 2.9, 0] });
      const bench = createProp('bench', { color: 'teal' }); bench.position.set(0, 0.48, -0.9); gz.add(bench);
      col.add({ type: 'circle', x, z, r: 2.3, y0: y - 2, y1: y + 0.48, walkable: true });
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; col.add({ type: 'circle', x: x + Math.sin(a) * 2.0, z: z + Math.cos(a) * 2.0, r: 0.12, y0: y, y1: y + 3 }); }
    } else if (id === 'promenade') {
      // along the shore: wherever the sand is dry and flat, a bench, a lamp, and bunting between the lamps
      let last = null, k = 0;
      for (let x = -46; x <= 22; x += 7) {
        let at = null; for (let z = 92; z <= 134 && !at; z += 1) { const h = H(x, z); if (h > 0.7 && h < 1.9 && !W.terrain.isRoad(x, z) && !col.resolve({ x, z }, 1, h, 1.5, 'world') && H(x, z + 3) < h) at = [x, z]; }
        if (!at) continue; const [px, pz] = at, h = H(px, pz);
        const lamp = createProp('lamppost', {}); lamp.position.set(px, h, pz); root.add(lamp); col.add({ type: 'circle', x: px, z: pz, r: 0.25, y0: h, y1: h + 3.6 });
        if (k++ % 2 === 0) { const b = createProp('bench', { color: ['teal', 'coral', 'mustard'][k % 3] }); b.position.set(px + 2.2, H(px + 2.2, pz), pz); b.rotation.y = Math.PI; root.add(b); col.add({ type: 'box', x: px + 2.2, z: pz, hx: 1, hz: 0.35, rot: 0, y0: h, y1: h + 0.5, walkable: true }); }
        if (last) { const bt = createProp('bunting', { to: [px - last[0], h - last[2], pz - last[1]], y0: 3.2, sag: 0.5, colors: ['sky', 'white', 'coral', 'butter'] }); bt.position.set(last[0], last[2], last[1]); root.add(bt); }
        last = [px, pz, h];
      }
    } else if (id === 'clocktower') {
      const spots = [[22, 10], [-10, 10], [6, 29], [20, -4], [-8, -4], [6, -9]];
      let at = spots[0]; for (const [x, z] of spots) { if (W.terrain.isRoad(x, z)) continue; if (!col.resolve({ x, z }, 2, H(x, z), 2, 'world')) { at = [x, z]; break; } }
      const [x, z] = at, y = H(x, z), tw = group(root, { p: [x, y, z] }); tw.rotation.y = Math.atan2(6 - x, 10 - z);
      part(tw, roundedBox(2.6, 0.6, 2.6, 0.12), M('stone', 'ivory'), { p: [0, 0.3, 0] });
      part(tw, roundedBox(1.8, 6.2, 1.8, 0.1), M('porcelain', 'cream'), { p: [0, 3.7, 0] });
      for (let i = 0; i < 3; i++) part(tw, roundedBox(1.95, 0.16, 1.95, 0.05), M('enamel', 'teal'), { p: [0, 1.4 + i * 2.1, 0] });
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, fx = Math.sin(a) * 0.92, fz = Math.cos(a) * 0.92, face = group(tw, { p: [fx, 5.9, fz] }); face.rotation.y = a;
        part(face, cyl(0.68, 0.68, 0.08, 28), M('porcelain', 'ivory'), { r: [Math.PI / 2, 0, 0] }); part(face, torus(0.68, 0.05, 6, 28), M('brass'), {});
        part(face, roundedBox(0.05, 0.42, 0.03, 0.01), M('enamel', 'midnight'), { p: [0, 0.18, 0.06] }); part(face, roundedBox(0.04, 0.55, 0.03, 0.01), M('enamel', 'midnight'), { p: [0.2, 0.05, 0.07], r: [0, 0, -1.2] }); }
      part(tw, cyl(1.15, 1.25, 0.3, 4), M('enamel', 'teal'), { p: [0, 7, 0], r: [0, Math.PI / 4, 0] });
      part(tw, lathe([[1.0, 0], [0.7, 0.5], [0.25, 1.1], [0.001, 1.6]], 4, 'ctroof'), M('roof', 'terracotta'), { p: [0, 7.15, 0], r: [0, Math.PI / 4, 0] });
      part(tw, sphere(0.16, 10, 8), M('brass'), { p: [0, 8.85, 0] });
      col.add({ type: 'box', x, z, hx: 1.3, hz: 1.3, rot: tw.rotation.y, y0: y - 1, y1: y + 9 });
      this.clock = { x, z };
    } else if (id === 'fountain') {
      const cols = ['coral', 'butter', 'teal', 'lilac', 'mint', 'rose', 'sky', 'mustard'];
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(root, sphere(0.16, 10, 8), glowM(cols[i % cols.length], 'fl' + (i % cols.length)), { p: [6 + Math.cos(a) * 3.55, H(6, 10) + 0.55, 10 + Math.sin(a) * 3.55], cast: false }); }
      part(root, sphere(0.35, 12, 10), glowM('butter', 'fltop'), { p: [6, H(6, 10) + 3.1, 10], cast: false });
    } else if (id === 'orchard') this.orchard(root);
    else if (id === 'treehouse') this.treehouse(root);
    mergeProp(root); // static: one mesh per material keeps phones happy
  }
  /** Open, fairly flat ground near (cx,cz), away from roads and other things; remembered so it stays put. */
  site(id, cx, cz, R, clear) {
    const d = this.data, W = this.game.world, H = (x, z) => W.height(x, z); d.sites = d.sites || {};
    if (d.sites[id]) return d.sites[id];
    let best = null, bs = Infinity;
    for (let k = 0; k < 160; k++) {
      const a = k * 2.39996, rr = Math.sqrt(k / 160) * R, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
      let lo = Infinity, hi = -Infinity, road = 0;
      for (const [ox, oz] of [[0, 0], [clear, 0], [-clear, 0], [0, clear], [0, -clear], [clear * 0.7, clear * 0.7], [-clear * 0.7, -clear * 0.7]]) { const h = H(x + ox, z + oz); lo = Math.min(lo, h); hi = Math.max(hi, h); if (W.terrain.isRoad(x + ox, z + oz)) road++; }
      if (lo < 0.6) continue;
      const s = (hi - lo) + road * 3 + W.col.near(x, z, clear, 'world').filter((c) => !c.walkable && !c.cover).length * 2 + rr * 0.01;
      if (s < bs) { bs = s; best = { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 }; }
    }
    return (d.sites[id] = best || { x: cx, z: cz });
  }
  orchard(root) {
    const g = this.game, W = g.world, H = (x, z) => W.height(x, z), col = W.col, S = this.site('orchard', -86, -4, 26, 7), r = rng(707);
    const fruit = ['coral', 'butter', 'rose', 'terracotta'];
    for (let i = 0; i < 6; i++) {
      const x = S.x + (i % 3 - 1) * 4.2 + (r() - 0.5) * 0.6, z = S.z + (i < 3 ? -2.3 : 2.3) + (r() - 0.5) * 0.6, y = H(x, z);
      const t = createTree({ kind: i % 2 ? 'round' : 'blossom', seed: 300 + i, size: 0.75, leaf: ['moss', 'fern', 'sage'][i % 3] }); t.position.set(x, y - 0.05, z); root.add(t);
      for (let k = 0; k < 9; k++) { const a = r() * Math.PI * 2, rad = 0.8 + r() * 0.5; part(root, sphere(0.13, 8, 6), M('ceramic', fruit[i % 4]), { p: [x + Math.cos(a) * rad, y + 2.4 + r() * 1.2, z + Math.sin(a) * rad], cast: false }); }
      col.add({ type: 'circle', x, z, r: 0.35, y0: y - 1, y1: y + 2.5, loc: 'world' });
    }
    const sy = H(S.x, S.z - 5.2), sign = createProp('signpost', { arrows: ['coral', 'mustard'] }); sign.position.set(S.x, sy - 0.05, S.z - 5.2); root.add(sign);
    col.add({ type: 'circle', x: S.x, z: S.z - 5.2, r: 0.15, y0: sy - 1, y1: sy + 2.4, loc: 'world' });
    const by = H(S.x + 1.2, S.z), basket = createProp('crate', { color: 'honey', label: 'coral' }); basket.position.set(S.x + 1.2, by - 0.05, S.z); basket.scale.setScalar(0.7); root.add(basket);
    g.interactions.add({ id: 'orchard_pick', pos: { x: S.x, y: H(S.x, S.z), z: S.z }, r: 3.2, prio: 0.6,
      label: (p) => { const D = this.orchardDay(); return D.picked[p.slot] ? null : '🧺 Pick fruit in the orchard'; }, act: (p) => this.pick(p) });
    this.orchardAt = S;
  }
  orchardDay() { const d = this.data, day = this.game.state.day; if (!d.orchard || d.orchard.day !== day) d.orchard = { day, picked: [0, 0], both: false }; return d.orchard; }
  pick(p) {
    const g = this.game, D = this.orchardDay(); if (D.picked[p.slot]) return;
    const now = g.state.day * 24 + g.state.hour, q = g.partnerOf(p), mate = q && D.picked[q.slot] && now - D.picked[q.slot] < 0.75 && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 15;
    D.picked[p.slot] = now; p.anim.play('interact', 1.2); g.audio.sfx('pickup', p.pos);
    const n = mate ? 4 : 3; p.give('berries', n); if (Math.random() < 0.35) p.give('wildflower', 1);
    if (mate) { q.give('berries', 1); if (!D.both) { D.both = true; if (g.together) g.together.grow(25); } g.toast(null, '🧺 Picking together: an extra handful each.'); }
    else g.toast(p, `🧺 A basket of fruit: ${n} glowberries${q ? `. Pick with ${q.name} for a bit more.` : '.'}`);
  }
  treehouse(root) {
    const g = this.game, W = g.world, H = (x, z) => W.height(x, z), col = W.col, S = this.site('treehouse', 138, -38, 24, 6);
    const x = S.x, z = S.z, y = Math.min(H(x, z), H(x + 2, z), H(x - 2, z), H(x, z + 2), H(x, z - 2)), top = y + 3.6, PR = 3.0;
    const th = group(root, { p: [x, y, z] });
    part(th, lathe([[0.95, 0], [0.7, 0.5], [0.6, 4], [0.5, 8], [0.3, 10]], 14, 'thtrunk'), M('wood', 'rust'));
    for (const [px, py, pz, s] of [[0, 9.6, 0, 2.6], [1.8, 8.6, 0.6, 1.7], [-1.6, 8.8, -0.8, 1.8], [0.4, 8.4, -2, 1.6], [-0.6, 8.3, 1.9, 1.6], [0, 11, 0, 1.6]]) part(th, sphere(s, 18, 12), M('vegetation', 'fern'), { p: [px, py, pz] });
    part(th, cyl(PR, PR, 0.22, 20), M('wood', 'honey'), { p: [0, 3.49, 0] });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; part(th, cyl(0.07, 0.09, 1.6, 6), M('wood', 'clay'), { p: [Math.sin(a) * 1.6, 2.7, Math.cos(a) * 1.6], r: [Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55] }); }
    const gap = Math.PI, posts = [];
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (Math.abs(((a - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.2) continue; posts.push(a); part(th, cyl(0.05, 0.05, 0.9, 6), M('wood', 'clay'), { p: [Math.sin(a) * (PR - 0.12), 4.05, Math.cos(a) * (PR - 0.12)] }); }
    for (let i = 0; i < posts.length - 1; i++) { const a0 = posts[i], a1 = posts[i + 1]; if (a1 - a0 > 0.5) continue; const am = (a0 + a1) / 2, len = 2 * (PR - 0.12) * Math.sin((a1 - a0) / 2); part(th, roundedBox(len + 0.06, 0.07, 0.07, 0.02), M('wood', 'honey'), { p: [Math.sin(am) * (PR - 0.12) * Math.cos((a1 - a0) / 2), 4.48, Math.cos(am) * (PR - 0.12) * Math.cos((a1 - a0) / 2)], r: [0, am + Math.PI / 2, 0] }); }
    // straight stairs down from the gap in the rail (local -z), 10 steps
    const N = 10, run = 0.5, sz0 = -PR + 0.05;
    for (let i = 0; i < N; i++) part(th, roundedBox(1.1, 0.12, 0.5, 0.03), M('wood', 'honey'), { p: [0, 3.6 - (i + 1) * 0.36, sz0 - (i + 0.5) * run] });
    for (const sx of [-0.6, 0.6]) part(th, roundedBox(0.08, 0.1, N * run * 1.17, 0.02), M('wood', 'clay'), { p: [sx, 1.8, sz0 - N * run / 2], r: [-Math.atan2(3.6, N * run), 0, 0] });
    // lanterns for the evening
    for (const a of [0.9, 2.3, 4.0, 5.4]) { part(th, sphere(0.14, 8, 6), glowM('ember', 'street'), { p: [Math.sin(a) * (PR - 0.12), 4.6, Math.cos(a) * (PR - 0.12)], cast: false }); }
    // a bench for two at the back, looking out over the woods
    const bench = createProp('bench', { color: 'sage' }); bench.position.set(0, 3.6, 1.7); bench.rotation.y = 0; th.add(bench);
    // colliders: trunk (ground to sky), platform (walkable, high so you can walk underneath), rail posts, stair ramp
    col.add({ type: 'circle', x, z, r: 0.75, y0: y - 1, y1: y + 11, loc: 'world' });
    col.add({ type: 'circle', x, z, r: PR, y0: top - 0.3, y1: top, walkable: true, loc: 'world' });
    for (const a of posts) col.add({ type: 'circle', x: x + Math.sin(a) * (PR - 0.1), z: z + Math.cos(a) * (PR - 0.1), r: 0.22, y0: top, y1: top + 1, loc: 'world' });
    col.add({ type: 'box', x, z: z + sz0 - N * run / 2, hx: 0.55, hz: N * run / 2, rot: 0, y0: y - 1, y1: top, walkable: true, ghost: true, ramp: { lo: y, hi: top, len: N * run } });
    const seats = [-0.45, 0.45].map((sx) => ({ x: x + sx, z: z + 1.7, y: top + 0.02, rot: 0, out: -0.8, spot: 'treehouse' }));
    g.interactions.add({ id: 'treehouse_sit', pos: { x, y: top, z: z + 1.0 }, r: 1.6, prio: 0.7,
      label: (p) => (p.benchAt ? null : '🪑 Sit up in the treehouse'), act: (p) => this.perch(p, seats) });
    this.treehouseAt = { x, z, top };
  }
  perch(p, seats) {
    const g = this.game, taken = seats.filter((s) => g.players.some((q) => q && q.benchAt && q.benchAt.b === s)), seat = seats.find((s) => !taken.includes(s)); if (!seat) return;
    g.cozy.sitAt(p, seat);
    const d = this.data, q = g.partnerOf(p), day = g.state.day, h = g.state.hour;
    if (!d.perched) { d.perched = true; p.rec.journal.unshift({ day, text: 'Sat at the top of the Forest Lookout.' }); }
    const view = h >= 20 || h < 5 ? 'Fireflies drift between the trunks below, and the stars come out through the leaves.' : h < 8 ? 'Morning mist hangs in the woods below. A woodpecker starts up somewhere.' : h >= 17 ? 'The light goes gold through the leaves, and the whole forest glows.' : 'Treetops in every direction, and the sea glinting past them.';
    g.caption(p, '🌳 ' + view);
    if (q && q.benchAt && seats.includes(q.benchAt.b) && d.perchDay !== day) { d.perchDay = day; if (g.together) g.together.grow(40); g.toast(null, `🌳 ${p.name} and ${q.name}, up in the treehouse together.`); }
  }
  rows() {
    const d = this.data;
    return PROJECT_IDS.map((id, i) => { const P = PROJECTS[id], pr = d.prog[id], f = this.frac(id);
      return { head: i === 0 ? `Town projects · ${PROJECT_IDS.filter((x) => this.isBuilt(x)).length}/${PROJECT_IDS.length} built` : undefined, label: `${P.icon} ${P.name}`, bar: this.isBuilt(id) ? 1 : f, right: this.raisingToday(id) ? 'today' : this.isBuilt(id) ? '✓ built' : d.done[id] !== undefined ? 'tomorrow' : `${Math.round(f * 100)}%`,
        sub: this.raisingToday(id) ? 'Raising day at the Town Hall: lend a hand!' : this.isBuilt(id) ? P.perk : `${Object.entries(P.needs).map(([k, n]) => `${ITEMS[k].name} ${Math.min(n, pr[k] || 0)}/${n}`).join(' · ')} · ${fmtMoney(pr.coins)}/${fmtMoney(P.coins)} — the board outside the Town Hall` }; });
  }
}
