// Tidewater Kitchen: a harbour restaurant you take over and run in shifts, order-rush style.
// Ring the bell to open. Guests come in, sit and wait to order; take the order at their table, cook each dish at
// its station (griddle, soup kettle, oven, tea urn, cold case), carry plates on your tray and serve them before
// their patience runs out. Happy guests leave coins and tips on the table; clear it for the next party.
// Valley-fresh ingredients in the larder (fish, forage, crops) make dishes worth more. Reputation unlocks the menu;
// takings buy upgrades. Both players can work the same shift.
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { travellerLook } from './travellers.js';
import { DINER, STATIONS, DISHES, DISH_IDS, LEVELS, UPGRADES, isFresh, isFish } from '../data/diner.js';
import { ITEMS } from '../data/items.js';
import { patternMat } from '../render/patterns.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { damp, dampAngle, rng, fmtMoney } from '../core/util.js';

const TABLES = [[-4.6, -0.9], [0.4, -0.9], [4.8, -0.9], [-4.6, 3.3], [4.8, 3.3]];
const AISLE = 1.3, DOOR = [0, 4.9], ST_Z = -5.45, COOK_Z = -4.35;
const PROPS = { grill: 'griddle', pot: 'soupKettle', oven: 'breadOven', urn: 'teaUrn', cold: 'coldCase' };
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/** A speech bubble sprite drawn on a canvas: emoji row + optional patience bar. */
function makeBubble(scale = 1) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  s.scale.set(1.7 * scale, 1.06 * scale, 1); s.renderOrder = 5; s.visible = false; s.userData = { c, tex, key: '' };
  return s;
}
function drawBubble(s, text, frac, tone) {
  const key = `${text}|${frac === null ? '-' : Math.round(frac * 24)}|${tone}`;
  if (s.userData.key === key) return; s.userData.key = key;
  const c = s.userData.c, x = c.getContext('2d');
  x.clearRect(0, 0, 256, 160);
  const bg = tone === 'ready' ? '#DDF3D2' : tone === 'bad' ? '#F6D9D2' : tone === 'coins' ? '#F7E7B5' : '#FAF6EE';
  x.fillStyle = bg; x.strokeStyle = tone === 'ready' ? '#2F7A55' : '#344B68'; x.lineWidth = 7;
  x.beginPath(); x.roundRect ? x.roundRect(8, 8, 240, 112, 34) : x.rect(8, 8, 240, 112); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(108, 117); x.lineTo(128, 150); x.lineTo(148, 117); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = bg; x.fillRect(110, 110, 36, 9);
  const big = [...text].length <= 2;
  x.font = `${big ? 62 : 46}px ${EMOJI_FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#344B68';
  x.fillText(text, 128, frac === null ? 64 : 54);
  if (frac !== null) {
    x.fillStyle = 'rgba(52,75,104,0.18)'; x.beginPath(); x.roundRect ? x.roundRect(40, 92, 176, 14, 7) : x.rect(40, 92, 176, 14); x.fill();
    x.fillStyle = frac > 0.5 ? '#5FA36B' : frac > 0.25 ? '#E8B84B' : '#D9614C';
    x.beginPath(); x.roundRect ? x.roundRect(40, 92, Math.max(14, 176 * frac), 14, 7) : x.rect(40, 92, 176 * frac, 14); x.fill();
  }
  s.userData.tex.needsUpdate = true; s.visible = true;
}

export class Diner {
  constructor(game) {
    this.game = game;
    this.I = game.interiors.get('diner'); this.o = this.I.origin;
    this.root = group(this.I.root, { name: 'diner' });
    this.shift = null; this.parties = []; this.walkers = [];
    this.buildRoom();
    game.bus.on('enter', ({ p, id }) => { if (id === 'diner') this.welcome(p); });
  }
  get data() {
    const st = this.game.state;
    return st.diner || (st.diner = { owned: false, rep: 0, shifts: 0, served: 0, earned: 0, best: 0, bestStars: 0, up: {}, larder: { fresh: 0, fish: 0 } });
  }
  load() { this.dressUp(); this.stockShow(); }
  owned() { return !!this.data.owned; }
  has(u) { return !!this.data.up[u]; }
  level() { let l = 1; LEVELS.forEach(([n], i) => { if (this.data.rep >= n) l = i + 1; }); return l; }
  levelName() { return LEVELS[this.level() - 1][1]; }
  menu() { const L = this.level(); return DISH_IDS.filter((k) => DISHES[k].level <= L); }
  special() { const m = this.menu().filter((k) => !DISHES[k].fish); return m[Math.floor(rng(this.game.state.day * 131 + 7)() * m.length)]; }
  tableCount() { return this.has('tables') ? 5 : 3; }
  trayCap() { return this.has('tray') ? 3 : 2; }
  W(x, z) { return { x: this.o.x + x, y: 0, z: this.o.z + z }; }

  // ------------------------------------------------------------------ room
  buildRoom() {
    const g = this.game, I = this.I, s = I.surf, col = g.world.col, add = (c) => col.add({ ...c, x: c.x + this.o.x, z: c.z + this.o.z, loc: 'diner' });
    for (const m of s.wall) { const gp = m.geometry.parameters || {}; m.material = patternMat('wall', 'wainscot', 'mint', Math.max(gp.width || 1, gp.depth || 1), gp.height || 4); }
    for (const m of s.floor) { const gp = m.geometry.parameters || {}; m.material = patternMat('floor', 'checker', 'cream', (gp.width || 1) * 1.8, (gp.depth || 1) * 1.8); }
    for (const m of s.lines) m.visible = false;
    // stations along the back wall
    this.stations = {};
    for (const [id, S] of Object.entries(STATIONS)) {
      const obj = createProp(PROPS[id], {}); obj.position.set(S.x, 0, ST_Z); this.root.add(obj);
      add({ type: 'box', x: S.x, z: ST_Z, hx: 0.72, hz: 0.42, y0: -1, y1: 1.6 });
      const st = { id, x: S.x, obj, slots: [], bubble: makeBubble(0.9) };
      st.bubble.position.set(S.x, 2.5, ST_Z + 0.3); this.root.add(st.bubble);
      obj.traverse((m) => { if (m.userData.soup) st.soup = m; });
      this.stations[id] = st;
      g.interactions.add({ id: 'dst_' + id, loc: 'diner', pos: { x: this.o.x + S.x, y: 0, z: this.o.z + COOK_Z }, r: 1.35, prio: 0.6,
        label: (p) => this.stationLabel(p, st), act: (p) => this.stationAct(p, st) });
    }
    const board = createProp('menuBoard', {}); board.position.set(0, 3.05, -5.93); this.root.add(board);
    for (const [z, c] of [[-1.4, 'teal'], [2.0, 'coral']]) { const pt = createProp('painting', { color: c }); pt.position.set(-7.93, 2.2, z); pt.rotation.y = Math.PI / 2; this.root.add(pt); }
    // bell podium by the door: open / upgrades / takings
    const bell = createProp('openSign', {}); bell.position.set(-2.3, 0, 4.2); this.root.add(bell); add({ type: 'box', x: -2.3, z: 4.2, hx: 0.38, hz: 0.28, y0: -1, y1: 1.1 });
    this.bellBubble = makeBubble(0.85); this.bellBubble.position.set(-2.3, 2.0, 4.2); this.root.add(this.bellBubble);
    g.interactions.add({ id: 'diner_bell', loc: 'diner', pos: this.W(-2.3, 3.4), r: 1.5, prio: 0.5, label: () => this.bellLabel(), act: (p) => this.bellAct(p) });
    // larder + scraps crock
    const lar = createProp('larder', {}); lar.position.set(7.45, 0, -2.4); lar.rotation.y = -Math.PI / 2; this.root.add(lar); add({ type: 'box', x: 7.45, z: -2.4, hx: 0.3, hz: 0.7, y0: -1, y1: 1.6 });
    lar.traverse((m) => { if (m.name === 'stock') this.stock = m; });
    g.interactions.add({ id: 'diner_larder', loc: 'diner', pos: this.W(6.6, -2.4), r: 1.4, prio: 0.4, label: () => (this.owned() ? `Valley-fresh larder · ${this.data.larder.fresh} fresh, ${this.data.larder.fish} fish` : null), act: (p) => this.larder(p) });
    const bin = createProp('binCrock', {}); bin.position.set(-7.3, 0, -3.6); this.root.add(bin); add({ type: 'circle', x: -7.3, z: -3.6, r: 0.36, y0: -1, y1: 0.7 });
    g.interactions.add({ id: 'diner_bin', loc: 'diner', pos: this.W(-6.6, -3.6), r: 1.3, prio: 0.3, label: (p) => (p.dTray && p.dTray.length ? 'Scrape plates into the scraps crock' : null), act: (p) => { p.dTray.length = 0; this.trayMesh(p); g.audio.sfx('tick'); } });
    // tables + chairs
    this.tables = TABLES.map(([x, z], i) => {
      const T = { i, x, z, party: null, coins: 0, obj: new THREE.Group(), bubble: makeBubble(), cols: [] };
      const tb = createProp('table', { color: i % 2 ? 'cream' : 'butter' }); T.obj.add(tb);
      for (const s2 of [-1, 1]) { const ch = createProp('chair', { color: i % 2 ? 'teal' : 'coral' }); ch.position.set(s2 * 0.95, 0, 0); ch.rotation.y = -s2 * Math.PI / 2; T.obj.add(ch); }
      const cloth = part(T.obj, cyl(0.72, 0.72, 0.012, 28), M('ceramic', i % 2 ? 'coral' : 'teal'), { p: [0, 0.83, 0], cast: false }); cloth.scale.set(0.75, 1, 0.75);
      T.coinG = group(T.obj, { p: [0, 0.84, 0] }); T.coinG.visible = false;
      for (let k = 0; k < 4; k++) part(T.coinG, cyl(0.06, 0.06, 0.02, 12), M('brass'), { p: [(k % 2) * 0.12 - 0.06, k * 0.022, Math.floor(k / 2) * 0.1 - 0.05] });
      T.plates = group(T.obj, { p: [0, 0.84, 0] });
      T.obj.position.set(x, 0, z); this.root.add(T.obj);
      T.bubble.position.set(x, 2.75, z); this.root.add(T.bubble);
      g.interactions.add({ id: 'dtab' + i, loc: 'diner', pos: () => (i < this.tableCount() ? this.W(x, z + (z < 1 ? 1.0 : -1.0)) : null), r: 1.55, prio: 0.55,
        label: (p) => this.tableLabel(p, T), act: (p) => this.tableAct(p, T) });
      return T;
    });
    this.dressUp();
  }
  /** Upgrades that show: extra tables, lanterns + bunting, gramophone, Pip. */
  dressUp() {
    const col = this.game.world.col;
    for (const T of this.tables) {
      const on = T.i < this.tableCount(); T.obj.visible = on;
      if (on && !T.cols.length) T.cols.push(col.add({ type: 'circle', x: this.o.x + T.x, z: this.o.z + T.z, r: 0.75, y0: -1, y1: 0.85, loc: 'diner' }));
    }
    if (this.has('lanterns') && !this.lanterns) {
      this.lanterns = group(this.root, { name: 'lanterns' });
      const cols = ['coral', 'butter', 'teal', 'mint', 'rose'];
      for (let i = 0; i < 9; i++) {
        const x = -6.4 + i * 1.6, z = 1.2 + Math.sin(i) * 0.4;
        part(this.lanterns, cyl(0.008, 0.008, 0.6, 4), M('brass'), { p: [x, 4.1, z], cast: false });
        part(this.lanterns, sphere(0.22, 14, 10), glowM(cols[i % cols.length], 'dlant' + (i % cols.length)), { p: [x, 3.7, z], s: [1, 1.2, 1], cast: false });
      }
      for (let i = 0; i < 18; i++) part(this.lanterns, roundedBox(0.26, 0.3, 0.02, 0.02), M('ceramic', cols[i % cols.length]), { p: [-7.6 + i * 0.9, 3.95 - Math.sin((i / 17) * Math.PI) * 0.35, -2.9], r: [0, 0, Math.PI / 4], s: [1, 1, 1], cast: false });
    }
    if (this.has('gramophone') && !this.gramo) { this.gramo = createProp('gramophone', {}); this.gramo.position.set(7.1, 0, 3.8); this.gramo.rotation.y = -Math.PI / 2; this.root.add(this.gramo); this.gramo.traverse((m) => { if (m.userData.spinY) this.gramoDisc = m; }); col.add({ type: 'circle', x: this.o.x + 7.1, z: this.o.z + 3.8, r: 0.4, y0: -1, y1: 1, loc: 'diner' }); }
    if (this.has('pip') && !this.pip) {
      const look = travellerLook(4242).look;
      const ch = createCharacter({ ...look, outfit: 'merchant', primaryColor: 'teal', secondaryColor: 'cream', hat: null, accessory: ['bandana'], name: 'Pip' });
      this.pip = { ch, anim: new Animator(ch), pos: new THREE.Vector3(6.2, 0, AISLE), yaw: -Math.PI / 2, path: [], task: null, wait: 0 };
      this.root.add(ch.root);
    }
  }

  // ------------------------------------------------------------------ podium
  welcome(p) {
    const g = this.game, d = this.data;
    if (!d.owned) g.toast(p, this.game.state.story >= DINER.story ? `Tidewater Kitchen has been shut since the old cook retired. Ring the bell to take it over · ${fmtMoney(DINER.price)}.` : 'Tidewater Kitchen is shuttered for now. Come back once you\'ve met the town.');
    else if (!this.shift) g.toast(p, `🔔 Ring the bell by the door to open for a shift. Today's special: ${DISHES[this.special()].emoji} ${DISHES[this.special()].name}.`);
  }
  bellLabel() {
    const d = this.data;
    if (!d.owned) return this.game.state.story >= DINER.story ? `Take over Tidewater Kitchen · ${fmtMoney(DINER.price)}` : 'Tidewater Kitchen – shuttered';
    if (this.shift) return this.shift.t > 0 ? 'Close early' : null;
    return '🔔 Tidewater Kitchen – open, upgrades, takings';
  }
  bellAct(p) {
    const g = this.game, d = this.data;
    if (!d.owned) {
      if (g.state.story < DINER.story) { g.toast(p, 'Meet the town first – Tidewater is for sale once you\'ve settled in.'); return; }
      p.dialog = { kind: 'shop', title: 'Tidewater Kitchen', sub: fmtMoney(DINER.price), sel: 0, text: 'A little harbour restaurant with a griddle, a soup kettle, a bread oven, a tea urn and a cold case, all a bit dusty. Take it over and run shifts: guests order, you cook and serve, and they pay in coins and tips.', options: [
        { label: `Take it over · ${fmtMoney(DINER.price)}`, disabled: g.state.funds < DINER.price, fn: () => { g.state.funds -= DINER.price; d.owned = true; g.dialogue.close(p); g.audio.sfx('discover'); g.banner(p, '🍲 Tidewater Kitchen', 'It\'s yours! Ring the bell to open for a shift. Take orders, cook at the stations and serve before patience runs out.'); g.log && g.log(`${p.name} took over Tidewater Kitchen.`, p); g.bus.emit('dinerOwned', { p }); } },
        { label: 'Not yet', fn: () => g.dialogue.close(p) }] };
      return;
    }
    if (this.shift) { if (this.shift.t > 0) { this.shift.t = 0; g.toast(null, 'Last orders! No new guests – finish serving the room.'); } return; }
    this.podium(p);
  }
  podium(p, sel = 0) {
    const g = this.game, d = this.data, sp = DISHES[this.special()], L = this.level(), next = LEVELS[L];
    const late = g.state.hour >= 23 || g.state.hour < 6;
    const opts = [
      { label: late ? '🔔 Open for a shift (opens 6:00–23:00)' : `🔔 Open for a shift · ${fmtMoney(DINER.supplies)} supplies`, disabled: late || g.state.funds < DINER.supplies, hint: `About three minutes of service. Special: ${sp.emoji} ${sp.name} (pays 1.5×).`, fn: () => { g.dialogue.close(p); this.open(p); } },
      { label: '🛠️ Upgrades', fn: () => this.upgrades(p) },
      { label: '📜 Menu', fn: () => this.menuPage(p) },
      { label: 'Done', fn: () => g.dialogue.close(p) },
    ];
    p.dialog = { kind: 'shop', title: 'Tidewater Kitchen', sub: `${this.levelName()} · rep ${d.rep}`, sel, options: opts,
      text: `${d.shifts} shifts · ${d.served} guests served · ${fmtMoney(d.earned)} taken · best shift ${'★'.repeat(d.bestStars) || '–'}.${next ? ` ${next[0] - d.rep} more reputation to "${next[1]}", which adds new dishes.` : ' Every dish is on the menu.'}` };
  }
  upgrades(p, sel = 0) {
    const g = this.game, d = this.data;
    const opts = Object.entries(UPGRADES).map(([k, u]) => ({ label: `${u.icon} ${u.name}${d.up[k] ? ' ✓' : ` · ${fmtMoney(u.cost)}`}`, hint: u.desc, disabled: !!d.up[k] || g.state.funds < u.cost,
      fn: () => { g.state.funds -= u.cost; d.up[k] = true; g.audio.sfx('coin'); g.toast(p, `${u.icon} ${u.name} – done!`, 'money'); this.dressUp(); this.upgrades(p, p.dialog.sel); } }));
    opts.push({ label: '‹ Back', fn: () => this.podium(p, 1) });
    p.dialog = { kind: 'shop', title: 'Tidewater Kitchen', sub: 'Upgrades', sel, options: opts, text: 'Spend the takings to make service smoother and the room cosier.' };
  }
  menuPage(p) {
    const g = this.game, L = this.level(), sp = this.special();
    const opts = DISH_IDS.map((k) => { const D = DISHES[k]; return { label: D.level <= L ? `${D.emoji} ${D.name} · ${fmtMoney(D.price)}${k === sp ? ' · today\'s special' : ''}` : `🔒 ${D.name} – at "${LEVELS[D.level - 1][1]}"`, hint: D.level <= L ? `${STATIONS[D.station].icon} ${STATIONS[D.station].name}${D.time ? ` · ${D.time}s` : ' · instant'}${D.fish ? ' · needs a fish in the larder' : ''}` : '', disabled: D.level > L, fn: () => {} }; });
    opts.push({ label: '‹ Back', fn: () => this.podium(p, 2) });
    p.dialog = { kind: 'shop', title: 'Tidewater Kitchen', sub: 'Menu', sel: 0, options: opts, text: 'Fresh ingredients from your larder make any dish "valley fresh" (+40%).' };
  }
  larder(p) {
    const g = this.game, d = this.data.larder, inv = p.rec.inv;
    const fresh = Object.keys(inv).filter((k) => isFresh(k, ITEMS[k]));
    if (!fresh.length) { g.toast(p, 'Bring fish, forage or crops – each one makes a dish valley fresh (+40%). Fish also unlock Catch of the Day.'); return; }
    let n = 0, f = 0;
    for (const k of fresh) { const c = inv[k]; if (isFish(ITEMS[k])) f += c; n += c; p.give(k, -c); }
    d.fresh += n; d.fish += f; this.stockShow();
    g.audio.sfx('pickup'); g.toast(p, `🧺 Stocked the larder: ${n} fresh ingredient${n > 1 ? 's' : ''}${f ? ` (${f} fish)` : ''}.`);
  }
  stockShow() { if (!this.stock) return; const n = this.data.larder.fresh; this.stock.children.forEach((m, i) => (m.visible = i < Math.min(12, n))); }

  // ------------------------------------------------------------------ shift
  open(p) {
    const g = this.game;
    if (g.state.funds < DINER.supplies) return;
    g.state.funds -= DINER.supplies;
    this.shift = { t: DINER.shift, spawn: 2, served: 0, happy: 0, angry: 0, coins: 0, tips: 0, rep: 0, streak: 0, best: 0, fresh: 0, by: p };
    for (const T of this.tables) { T.coins = 0; T.coinG.visible = false; }
    g.audio.sfx('chime'); g.banner(null, '🔔 Tidewater is open', 'Guests are on their way. Take orders at the tables, cook at the stations, serve before the hearts run out!');
  }
  finish() {
    const g = this.game, S = this.shift, d = this.data;
    for (const T of this.tables) { if (T.coins) { S.coins += T.coins; g.state.funds += T.coins; } T.coins = 0; T.coinG.visible = false; T.bubble.visible = false; }
    for (const st of Object.values(this.stations)) { st.slots = []; st.bubble.visible = false; }
    for (const p of g.players) if (p && p.dTray) { p.dTray.length = 0; this.trayMesh(p); }
    const total = S.served + S.angry, ratio = total ? S.happy / total : 0;
    const stars = S.served === 0 ? 0 : ratio >= 0.95 && S.served >= 8 ? 3 : ratio >= 0.8 ? 2 : ratio >= 0.5 ? 1 : 0;
    const lv0 = this.level();
    d.rep += S.rep + stars * 2; d.shifts++; d.served += S.served; d.earned += S.coins; d.best = Math.max(d.best, S.coins); d.bestStars = Math.max(d.bestStars, stars);
    g.state.stats.dinerShifts = (g.state.stats.dinerShifts || 0) + 1;
    this.shift = null;
    const up = this.level() > lv0;
    const text = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  ${S.served} served · ${S.angry} left grumpy · best streak ${S.best}\nTakings ${fmtMoney(S.coins)} (tips ${fmtMoney(S.tips)})${S.fresh ? ` · ${S.fresh} valley-fresh dishes` : ''} · reputation +${S.rep + stars * 2}${up ? `\nTidewater is now a "${this.levelName()}" – new dishes on the menu!` : ''}`;
    g.audio.sfx(stars >= 2 ? 'discover' : 'chime');
    for (const p of g.players) if (p && p.loc === 'diner') p.dialog = { kind: 'shop', title: 'Shift report', sub: 'Tidewater Kitchen', sel: 0, text, options: [{ label: 'Lovely', fn: () => g.dialogue.close(p) }] };
    g.toast(null, `🍲 Tidewater shift: ${fmtMoney(S.coins)} taken, ${'★'.repeat(stars) || 'no stars'}.`, 'money');
    g.log && g.log(`Tidewater shift: ${S.served} guests, ${fmtMoney(S.coins)}.`);
    g.bus.emit('dinerShift', { served: S.served, stars });
  }
  spawnParty() {
    const free = this.tables.filter((T) => T.i < this.tableCount() && !T.party && !T.coins);
    if (!free.length) return false;
    const T = free[Math.floor(Math.random() * free.length)];
    const S0 = this.shift, vip = !!S0 && !S0.critic && this.level() >= 2 && S0.t < DINER.shift * 0.66 && S0.t > 45 && Math.random() < 0.5;
    if (vip) S0.critic = true;
    const n = vip ? 1 : Math.random() < 0.35 ? 2 : 1, menu = this.menu().filter((k) => !DISHES[k].fish || this.data.larder.fish > this.reservedFish()), sp = this.special();
    const party = { T, guests: [], phase: 'arrive', pat: 1, max: 1, dishes: [], got: [], eatT: 0, value: 0, tips: 0, fresh: 0, vip };
    if (vip) { const m2 = menu.slice().sort((a, b) => DISHES[b].price - DISHES[a].price); party.dishes.push(m2[0]); this.game.toast(null, '🎩 A food critic from the Coast Gazette has just walked in. Impress them!', 'big'); this.game.audio.sfx('chime'); }
    for (let k = 0; k < n; k++) {
      const dish = Math.random() < 0.3 && menu.includes(sp) ? sp : menu[Math.floor(Math.random() * menu.length)];
      party.dishes.push(dish);
      const info = travellerLook(Math.floor(Math.random() * 1e6));
      if (vip) Object.assign(info.look, { outfit: 'formal', primaryColor: 'plum', secondaryColor: 'ivory', hat: 'tophat', hatColor: 'plum', accessory: ['glasses'] });
      const ch = createCharacter({ ...info.look, name: info.name }); this.root.add(ch.root);
      const side = n === 1 ? (Math.random() < 0.5 ? -1 : 1) : (k ? 1 : -1), cx = T.x + side * 0.95;
      const gst = { ch, anim: new Animator(ch), pos: new THREE.Vector3(DOOR[0] + (k ? 0.6 : 0), 0, DOOR[1] + k * 0.6), yaw: Math.PI, side, seat: { x: cx, z: T.z }, path: [{ x: 0, z: AISLE }, { x: cx, z: AISLE }, { x: cx, z: T.z }], seated: false, party };
      ch.root.position.copy(gst.pos);
      party.guests.push(gst); this.walkers.push(gst);
    }
    T.party = party; this.parties.push(party);
    return true;
  }
  reservedFish() { let n = 0; for (const P of this.parties) for (const k of P.dishes) if (DISHES[k].fish) n++; return n; }
  patMul() { return this.has('lanterns') ? 1.3 : 1; }
  leave(party, angry) {
    const g = this.game, S = this.shift, T = party.T;
    party.phase = 'gone';
    for (const gst of party.guests) {
      gst.seated = false; const x = gst.seat.x;
      gst.path = [{ x, z: AISLE }, { x: 0, z: AISLE }, { x: DOOR[0], z: DOOR[1] + 0.8 }]; gst.leaving = true;
      if (angry) { gst.ch.face.expression = 'sad'; } else { gst.ch.face.expression = 'happy'; gst.anim.play('wave', 1.2); }
    }
    T.plates.clear();
    if (angry) {
      T.party = null; T.bubble.visible = false;
      if (S) { S.angry++; S.streak = 0; S.rep = Math.max(0, S.rep - (party.vip ? 4 : 1)); }
      g.toast(null, '💢 A party gave up waiting and left.'); g.audio.sfx('tick');
    } else {
      T.party = null; T.coins = Math.round((party.value + party.tips) * (party.vip ? 3 : 1) * (g.skills && g.skills.any('goodhost') ? 1.15 : 1)); T.coinG.visible = true;
      if (party.vip && S) { S.rep += 6; g.toast(null, '🎩 The critic leaves smiling: “A harbour gem.” Reputation +6, and a very generous tip.', 'big'); g.audio.sfx('discover'); }
      if (S) { S.served += party.guests.length; S.happy += party.guests.length; S.streak++; S.best = Math.max(S.best, S.streak); S.rep += party.guests.length + (party.fresh ? 1 : 0); S.tips += Math.round(party.tips); }
    }
    this.parties = this.parties.filter((q) => q !== party);
  }

  // ------------------------------------------------------------------ tables
  tableLabel(p, T) {
    const P = T.party;
    if (!P) return T.coins ? `Collect ${fmtMoney(T.coins)} and clear the table` : null;
    if (P.phase === 'order') return `Take the order${P.guests.length > 1 ? ' (party of 2)' : ''}`;
    if (P.phase === 'food') {
      const want = this.wants(P), have = (p.dTray || []).filter((x) => want.includes(x.dish));
      return have.length ? `Serve ${have.map((x) => DISHES[x.dish].emoji).join(' ')}` : `Waiting for ${want.map((k) => DISHES[k].emoji + ' ' + DISHES[k].name).join(', ')}`;
    }
    if (P.phase === 'eat') return 'Enjoying their meal';
    return null;
  }
  wants(P) { const left = P.dishes.slice(); for (const k of P.got) left.splice(left.indexOf(k), 1); return left; }
  tableAct(p, T) {
    const g = this.game, P = T.party;
    if (!P && T.coins) { this.collect(T, p); return; }
    if (!P) return;
    if (P.phase === 'order') { this.takeOrder(P, p); return; }
    if (P.phase === 'food') {
      const tray = p.dTray || [];
      let served = 0;
      for (const k of this.wants(P)) { const i = tray.findIndex((x) => x.dish === k); if (i < 0) continue; this.serve(P, tray.splice(i, 1)[0]); served++; }
      if (!served) { g.toast(p, `They ordered ${this.wants(P).map((k) => DISHES[k].emoji).join(' ')}.`); return; }
      this.trayMesh(p); p.anim.play('interact', 0.6); g.audio.sfx('pickup', p.pos);
    }
  }
  takeOrder(P, p) {
    P.phase = 'food'; P.max = (42 + 10 * P.dishes.length) * this.patMul(); P.pat = 1;
    if (p) { p.anim.play('nod', 0.8); this.game.audio.sfx('tick'); }
    for (const gst of P.guests) { gst.anim.play('gesture', 1); }
  }
  serve(P, plate) {
    const g = this.game, S = this.shift, D = DISHES[plate.dish], L = this.data.larder;
    P.got.push(plate.dish);
    const pm = part(P.T.plates, cyl(0.17, 0.15, 0.03, 16), M('porcelain', 'white'), { p: [P.got.length === 1 ? -0.3 : 0.3, 0.01, 0], cast: false });
    part(P.T.plates, sphere(0.09, 10, 8), M('ceramic', ['butter', 'coral', 'rust', 'mint'][P.got.length % 4]), { p: [pm.position.x, 0.06, 0], s: [1.2, 0.6, 1.2], cast: false });
    let v = D.price * plate.q * (plate.dish === this.special() ? 1.5 : 1);
    if (D.fish && L.fish > 0) { L.fish--; L.fresh = Math.max(0, L.fresh - 1); v *= 1.2; P.fresh++; if (S) S.fresh++; }
    else if (L.fresh > 0) { L.fresh--; v *= 1.4; P.fresh++; if (S) S.fresh++; }
    this.stockShow();
    const streak = S ? Math.min(S.streak, 6) : 0;
    P.value += v; P.tips += D.price * 0.5 * P.pat * (1 + streak * 0.1) * (this.has('gramophone') ? 1.15 : 1) * (this.game.projects && this.game.projects.isBuilt('lamps') ? 1.1 : 1);
    if (!this.wants(P).length) { P.phase = 'eat'; P.eatT = 5 + Math.random() * 2; for (const gst of P.guests) { gst.ch.face.expression = 'happy'; gst.exprT = 2; } }
  }
  collect(T, p) {
    const g = this.game, n = T.coins; T.coins = 0; T.coinG.visible = false; T.bubble.visible = false;
    g.state.funds += n; if (this.shift) this.shift.coins += n;
    if (p) { p.anim.play('wipe', 0.9); g.audio.sfx('coin', p.pos); g.toast(p, `+${fmtMoney(n)}`, 'money'); }
  }

  // ------------------------------------------------------------------ stations + tray
  cookTime(k) { return DISHES[k].time * (this.has('kettles') ? 0.75 : 1); }
  cap(st) { return (st.id === 'grill' || st.id === 'oven') && this.has('griddle') ? 2 : 1; }
  needed(stId) {
    const want = [];
    for (const P of this.parties) if (P.phase === 'food') want.push(...this.wants(P));
    const drop = (k) => { const i = want.indexOf(k); if (i >= 0) want.splice(i, 1); };
    for (const p of this.game.players) if (p && p.dTray) for (const x of p.dTray) drop(x.dish);
    for (const st of Object.values(this.stations)) for (const s of st.slots) drop(s.dish);
    return want.find((k) => DISHES[k].station === stId) || null;
  }
  stationLabel(p, st) {
    if (!this.shift) return this.owned() ? `${STATIONS[st.id].name} – ring the bell to open` : null;
    const ready = st.slots.find((s) => s.t <= 0), tray = p.dTray || [];
    if (ready && tray.length < this.trayCap()) return `Pick up ${DISHES[ready.dish].emoji} ${DISHES[ready.dish].name}${ready.over > 12 ? ' (a bit crispy)' : ''}`;
    if (ready) return 'Your tray is full';
    const k = this.needed(st.id);
    if (st.slots.length < this.cap(st) && k) return st.id === 'cold' ? `Scoop ${DISHES[k].emoji} ${DISHES[k].name}` : `Cook ${DISHES[k].emoji} ${DISHES[k].name}`;
    if (st.slots.length) return `${STATIONS[st.id].name}: cooking…`;
    return `${STATIONS[st.id].name} – nothing ordered`;
  }
  stationAct(p, st) {
    const g = this.game; if (!this.shift) return;
    p.dTray = p.dTray || [];
    const ri = st.slots.findIndex((s) => s.t <= 0);
    if (ri >= 0) {
      if (p.dTray.length >= this.trayCap()) { g.toast(p, 'Tray full – serve something first.'); return; }
      const s = st.slots.splice(ri, 1)[0]; p.dTray.push({ dish: s.dish, q: s.over > 12 ? 0.6 : 1 }); this.trayMesh(p);
      p.anim.play('interact', 0.5); g.audio.sfx('pickup', p.pos); return;
    }
    const k = this.needed(st.id);
    if (!k) { g.toast(p, 'No one has ordered from here yet. Take orders at the tables.'); return; }
    if (st.slots.length >= this.cap(st)) return;
    if (st.id === 'cold') {
      if (p.dTray.length >= this.trayCap()) { g.toast(p, 'Tray full – serve something first.'); return; }
      p.dTray.push({ dish: k, q: 1 }); this.trayMesh(p); p.anim.play('tool', 0.6); g.audio.sfx('pickup', p.pos); return;
    }
    st.slots.push({ dish: k, t: this.cookTime(k), T: this.cookTime(k), over: 0 });
    p.anim.play('tool', 0.8); g.audio.sfx('tick', p.pos);
  }
  trayMesh(p) {
    if (p.dTrayG) { p.ch.root.remove(p.dTrayG); p.dTrayG = null; }
    if (!p.dTray || !p.dTray.length) return;
    const G = group(p.ch.root, { p: [0, 1.08, 0.42] });
    part(G, cyl(0.36, 0.36, 0.025, 24), M('brass'), {});
    p.dTray.forEach((x, i) => {
      const a = (i - (p.dTray.length - 1) / 2) * 0.32;
      const plate = makeBubble(0.26); drawBubble(plate, DISHES[x.dish].emoji, null, ''); plate.position.set(a, 0.3, 0); G.add(plate);
      part(G, cyl(0.12, 0.1, 0.02, 14), M('porcelain', 'white'), { p: [a, 0.025, 0] });
    });
    p.dTrayG = G;
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game, S = this.shift;
    const inside = g.players.some((p) => p && p.loc === 'diner');
    this.bellBubble.visible = false;
    if (this.owned() && !S && inside) drawBubble(this.bellBubble, '🔔', null, '');
    if (!inside) return; // the room waits for you
    if (this.gramoDisc && this.has('gramophone')) this.gramoDisc.rotation.y += dt * 3;
    if (this.pip) this.updatePip(dt);
    if (S) {
      if (S.t > 0) { S.t -= dt; S.spawn -= dt; if (S.spawn <= 0) { S.spawn = Math.max(6, 15 - this.level() * 1.6) * (0.7 + Math.random() * 0.6); if (!this.spawnParty()) S.spawn = 2; } }
      if (S.t <= 0 && !this.parties.length && !this.walkers.length) { S.wrap = (S.wrap || 0) + dt; if (S.wrap > 1.2) this.finish(); }
      else if (S.t <= -60) { for (const P of this.parties.slice()) this.leave(P, true); }
    }
    // parties
    for (const P of this.parties.slice()) {
      const T = P.T;
      if (P.phase === 'arrive') { if (P.guests.every((x) => x.seated)) { P.phase = 'order'; P.max = (P.vip ? 24 : 30) * this.patMul(); P.pat = 1; } }
      else if (P.phase === 'order' || P.phase === 'food') {
        P.pat -= dt / P.max;
        if (P.pat <= 0) { this.leave(P, true); continue; }
        drawBubble(T.bubble, P.phase === 'order' ? (P.vip ? '🎩❗' : '❗') : (P.vip ? '🎩' : '') + this.wants(P).map((k) => DISHES[k].emoji).join(''), P.pat, P.pat < 0.25 ? 'bad' : '');
      } else if (P.phase === 'eat') {
        P.eatT -= dt; drawBubble(T.bubble, '😋', null, 'ready');
        for (const gst of P.guests) if (!gst.anim.action && Math.random() < dt * 0.5) gst.anim.play('nod', 0.6);
        if (P.eatT <= 0) this.leave(P, false);
      }
    }
    for (const T of this.tables) if (!T.party) { if (T.coins) drawBubble(T.bubble, '🪙', null, 'coins'); else T.bubble.visible = false; }
    // stations
    for (const st of Object.values(this.stations)) {
      for (const s of st.slots) { if (s.t > 0) s.t -= dt; else s.over += dt; }
      if (st.slots.length) {
        const s = st.slots.find((x) => x.t <= 0) || st.slots[0];
        drawBubble(st.bubble, DISHES[s.dish].emoji + (st.slots.length > 1 ? DISHES[st.slots[1].dish].emoji : ''), s.t > 0 ? 1 - s.t / s.T : null, s.t <= 0 ? (s.over > 12 ? 'bad' : 'ready') : '');
      } else st.bubble.visible = false;
      if (st.soup) st.soup.position.y = 1.38 + (st.slots.length ? Math.sin(performance.now() / 150) * 0.01 : 0);
    }
    // guests walking in, sitting, leaving
    for (const w of this.walkers.slice()) {
      if (w.seated) {
        w.anim.update(dt, { state: 'bench', speed: 0, grounded: true, seatY: 0.48 });
        w.ch.root.position.set(w.seat.x - w.side * 0.12, 0, w.seat.z); w.ch.root.rotation.y = -w.side * Math.PI / 2;
        if (w.exprT !== undefined && (w.exprT -= dt) < 0) { w.ch.face.expression = 'neutral'; w.exprT = undefined; }
        continue;
      }
      const tgt = w.path[0];
      if (!tgt) {
        if (w.leaving) { this.root.remove(w.ch.root); this.walkers = this.walkers.filter((x) => x !== w); continue; }
        w.seated = true; continue;
      }
      const dx = tgt.x - w.pos.x, dz = tgt.z - w.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.12) { w.path.shift(); continue; }
      const sp = Math.min(d / dt, 1.6);
      w.yaw = dampAngle(w.yaw, Math.atan2(dx, dz), 10, dt);
      w.pos.x += dx / d * sp * dt; w.pos.z += dz / d * sp * dt;
      w.anim.update(dt, { state: 'loco', speed: 1.4, grounded: true });
      w.ch.root.position.copy(w.pos); w.ch.root.rotation.y = w.yaw;
    }
  }
  updatePip(dt) {
    const P = this.pip, S = this.shift;
    if (!P.task && S) {
      const T = this.tables.find((t) => (t.party && t.party.phase === 'order' && t.party.pat < 0.92 && !t.pipped) || (!t.party && t.coins && !t.pipped));
      if (T) { T.pipped = true; P.task = T; const x = T.x + (T.x > 0 ? -1.4 : 1.4); P.path = [{ x: P.pos.x, z: AISLE }, { x, z: AISLE }, { x, z: T.z + (T.z < 1 ? 1.0 : -1.0) }]; }
    }
    const tgt = P.path[0];
    if (tgt) {
      const dx = tgt.x - P.pos.x, dz = tgt.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.12) P.path.shift();
      else { const sp = Math.min(d / dt, 1.9); P.yaw = dampAngle(P.yaw, Math.atan2(dx, dz), 10, dt); P.pos.x += dx / d * sp * dt; P.pos.z += dz / d * sp * dt; }
      P.anim.update(dt, { state: 'loco', speed: d < 0.12 ? 0 : 1.6, grounded: true });
    } else if (P.task) {
      const T = P.task; P.wait += dt;
      P.yaw = dampAngle(P.yaw, Math.atan2(T.x - P.pos.x, T.z - P.pos.z), 8, dt);
      if (P.wait > 0.9) {
        if (T.party && T.party.phase === 'order') { this.takeOrder(T.party, null); P.anim.play('nod', 0.8); }
        else if (!T.party && T.coins) { this.collect(T, null); P.anim.play('wipe', 0.9); }
        T.pipped = false; P.task = null; P.wait = 0;
      }
      P.anim.update(dt, { state: 'loco', speed: 0, grounded: true });
    } else P.anim.update(dt, { state: 'loco', speed: 0, grounded: true });
    P.ch.root.position.copy(P.pos); P.ch.root.rotation.y = P.yaw;
  }
  /** HUD strip while a shift is on (or the room is open). */
  hud(p) {
    const S = this.shift; if (!S || p.loc !== 'diner') return '';
    const tL = Math.max(0, Math.ceil(S.t)), mm = `${Math.floor(tL / 60)}:${String(tL % 60).padStart(2, '0')}`;
    const tickets = this.parties.filter((P) => P.phase === 'food').map((P) => `<span class="dn-tk">T${P.T.i + 1} ${this.wants(P).map((k) => DISHES[k].emoji).join('')}</span>`).join('');
    const tray = (p.dTray || []).map((x) => DISHES[x.dish].emoji).join('');
    return `<div class="dn-top"><b>🍲 Tidewater</b><span>${S.t > 0 ? `⏱ ${mm}` : 'Last orders'}</span><span>◈ ${S.coins}</span><span>🙂 ${S.happy} · 💢 ${S.angry}</span>${S.streak > 1 ? `<span class="dn-streak">streak ×${S.streak}</span>` : ''}</div>`
      + `<div class="dn-row">${tickets || '<span class="dn-tk dim">No tickets – take orders at the tables</span>'}${tray ? `<span class="dn-tray">Tray ${tray}</span>` : ''}</div>`;
  }
}
