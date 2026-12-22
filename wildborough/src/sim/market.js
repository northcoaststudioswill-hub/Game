// Market Day: every Thornday from 8 am to 2 pm you can run your own stall on the plaza, between the regular traders.
//  • Stock it with up to six kinds of goods from your pack (meals, produce, fish, forage, materials…), up to five of each.
//  • Pick a price mood: Bargain (cheap, everyone buys, friends love it), Fair, or Premium (more coin, more haggling).
//  • One kind of goods is in demand each week and sells for 40% more. The Today tab says which.
//  • Residents wander over and queue at the counter. Serve them before they lose patience; some will haggle.
//  • At 2 pm the market packs up: unsold goods go back in your pack and you get a summary.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { FISH } from '../data/fish.js';
import { WEEKDAYS, weekday } from './bandstand.js';
import { exhibit } from './galleries.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere } from '../gen/geo.js';
import { icon } from '../ui/icons.js';
import { rng, pick, fmtMoney } from '../core/util.js';

export const MARKET_DAY = 3, MARKET_HOURS = [8, 14];
const SX = 5, SZ = 22.6, ROT = Math.atan2(6 - SX, 10 - SZ); // faces the fountain
const MOODS = [
  { id: 'bargain', name: 'Bargain', icon: '🏷️', mult: 0.85, buy: 1.0, haggle: 0, friend: 1.2, text: 'Cheap and cheerful – everyone buys and they love you for it.' },
  { id: 'fair', name: 'Fair', icon: '⚖️', mult: 1.15, buy: 0.9, haggle: 0.25, friend: 0.6, text: 'A little over shop prices. Most people pay without a fuss.' },
  { id: 'premium', name: 'Premium', icon: '💎', mult: 1.5, buy: 0.7, haggle: 0.6, friend: 0.2, text: 'Top coin, but expect haggling and a few walk-aways.' },
];
const KINDS = {
  meals: { name: 'Home cooking', test: (k) => ITEMS[k].meal },
  produce: { name: 'Garden & farm produce', test: (k) => ITEMS[k].produce || ['berries', 'glowmoss', 'honey', 'lanternbloom', 'wool'].includes(k) },
  fish: { name: 'Fresh fish', test: (k) => !!FISH[k] },
  forage: { name: 'Forage & finds', test: (k) => ITEMS[k].forage },
  crafts: { name: 'Crafts & materials', test: (k) => ITEMS[k].material || ITEMS[k].pottery || k === 'bait' },
};
const KIND_IDS = Object.keys(KINDS);
const kindOf = (k) => KIND_IDS.find((c) => KINDS[c].test(k));
const sellable = (k) => ITEMS[k] && ITEMS[k].value > 0 && !ITEMS[k].key && !ITEMS[k].cargo && !ITEMS[k].research && !ITEMS[k].decor && kindOf(k);
const short = (n) => n.def.name.replace(/"[^"]*" /, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0];

export class Market {
  constructor(game) {
    this.game = game; this.t = 0; this.queue = []; this.spawnT = 0; this.goods = null;
    const H = game.world.height, y = H(SX, SZ), root = this.root = group(game.scene, { p: [SX, y, SZ], r: [0, ROT, 0], name: 'market_stall' });
    part(root, roundedBox(2.6, 0.92, 1.0, 0.12), M('wood', 'honey'), { p: [0, 0.46, 0] });
    part(root, roundedBox(2.7, 0.06, 1.1, 0.03), M('wood', 'rust'), { p: [0, 0.95, 0] });
    part(root, roundedBox(2.5, 0.5, 0.04, 0.04), M('enamel', 'teal'), { p: [0, 0.55, 0.51] });
    for (const s of [-1, 1]) for (const z of [-0.45, 0.45]) part(root, cyl(0.045, 0.045, 2.3, 8), M('brass'), { p: [s * 1.25, 1.15, z] });
    for (let i = 0; i < 7; i++) part(root, roundedBox(0.4, 0.05, 1.35, 0.02), M('enamel', i % 2 ? 'butter' : 'teal'), { p: [-1.2 + i * 0.4, 2.33, 0.1], r: [0.18, 0, 0] });
    for (let i = 0; i < 7; i++) part(root, sphere(0.1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), M('enamel', i % 2 ? 'butter' : 'teal'), { p: [-1.2 + i * 0.4, 2.2, 0.78], r: [Math.PI, 0, 0] });
    const sign = this.sign = group(root, { p: [0, 0.05, 0.95], r: [0.2, 0, 0] });
    part(sign, roundedBox(0.7, 0.9, 0.05, 0.04), M('enamel', 'midnight'), { p: [0, 0.45, 0] });
    part(sign, roundedBox(0.6, 0.3, 0.02, 0.02), M('porcelain', 'cream'), { p: [0, 0.68, 0.03] });
    this.goodsRoot = group(root, { p: [0, 0.98, 0.1] });
    game.world.col.add({ type: 'box', x: SX, z: SZ, hx: 1.35, hz: 0.55, rot: ROT, y0: y - 1, y1: y + 1.0 });
    const fwd = (d) => ({ x: SX + Math.sin(ROT) * d, z: SZ + Math.cos(ROT) * d });
    this.back = fwd(-1.3); this.front = (i) => { const f = fwd(1.6 + i * 1.1); return { x: f.x + Math.cos(ROT) * (i % 2 ? 0.5 : -0.3), z: f.z - Math.sin(ROT) * (i % 2 ? 0.5 : -0.3) }; };
    game.interactions.add({ id: 'market_stall', pos: () => ({ x: this.back.x, y, z: this.back.z }), r: 2.0, prio: 0.4, label: () => this.label(), act: (p) => this.open(p) });
    game.interactions.add({ id: 'market_front', pos: () => { const f = fwd(1.3); return { x: f.x, y, z: f.z }; }, r: 1.7, prio: 0.3, label: () => (this.live() ? null : `🧺 Your market stall · ${WEEKDAYS[MARKET_DAY]}s 8 am – 2 pm`), act: (p) => this.open(p) });
    game.interactions.add({ id: 'market_serve', pos: () => { const c = this.queue[0]; return c && c.ready ? { x: this.back.x, y, z: this.back.z } : null; }, r: 2.4, prio: 0.9, label: () => { const c = this.queue[0]; return c ? `💬 Serve ${short(c.n)}: ${ITEMS[c.want].name} · ${fmtMoney(this.price(c.want))}` : null; }, act: (p) => this.serve(p) });
    game.bus.on('newDay', () => { this.goods = null; });
  }
  get data() { const st = this.game.state, d = st.market || (st.market = {}); d.days = d.days || 0; d.sold = d.sold || 0; d.earned = d.earned || 0; d.best = d.best || 0; return d; }
  isDay(day = this.game.state.day) { return weekday(day) === MARKET_DAY; }
  live() { const h = this.game.state.hour; return this.isDay() && h >= MARKET_HOURS[0] && h < MARKET_HOURS[1]; }
  hot(day = this.game.state.day) { return KIND_IDS[Math.floor(rng(Math.floor((day - 1) / 7) * 29 + 11)() * KIND_IDS.length)]; }
  hotName(day) { return KINDS[this.hot(day)].name; }
  get stall() { const g = this.game, d = this.data; if (!this.goods || this.goods.day !== g.state.day) this.goods = { day: g.state.day, items: {}, by: {}, mood: 1, open: false, sold: 0, earned: 0, served: [] }; return this.goods; }
  label() {
    if (!this.live()) return null; const s = this.stall, n = Object.values(s.items).reduce((a, b) => a + b, 0);
    return s.open ? `🧺 Your stall · ${n} on display · ${fmtMoney(s.earned)} taken` : '🧺 Set up your market stall';
  }
  price(k) { const s = this.stall, S = this.game.skills; return Math.max(1, Math.round(ITEMS[k].value * MOODS[s.mood].mult * (kindOf(k) === this.hot() ? 1.4 : 1) * (S && S.any('artisan') ? 1.2 : 1) * (S && S.any('goodhost') ? 1.15 : 1))); }
  // ------------------------------------------------------------------ the stall dialog
  open(p, sel = 0) {
    const g = this.game, s = this.stall;
    if (!this.live()) { g.toast(p, this.isDay() ? `Market Day runs 8 am – 2 pm. ${this.hotName()} are in demand this week.` : `Market Day is every ${WEEKDAYS[MARKET_DAY]}, 8 am – 2 pm, right here on the plaza. This week: ${this.hotName()} sell for 40% more.`); return; }
    const kinds = Object.keys(s.items).length, opts = [];
    opts.push({ label: `${MOODS[s.mood].icon} Prices: ${MOODS[s.mood].name}`, hint: `${MOODS[s.mood].text} (left/right or choose to change)`, fn: () => { s.mood = (s.mood + 1) % 3; this.open(p, 0); }, alt: () => { s.mood = (s.mood + 2) % 3; this.open(p, 0); } });
    for (const [k, n] of Object.entries(s.items)) opts.push({ label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} ×${n} · ${fmtMoney(this.price(k))}`, hint: 'On display – choose to take one back', fn: () => { this.unstock(p, k, 1); this.open(p, opts.length ? sel : 0); } });
    const inv = Object.entries(p.rec.inv).filter(([k, n]) => n > 0 && sellable(k) && (s.items[k] || 0) < 5 && (s.items[k] || kinds < 6)).sort((a, b) => (kindOf(b[0]) === this.hot()) - (kindOf(a[0]) === this.hot()) || ITEMS[b[0]].value - ITEMS[a[0]].value);
    for (const [k, n] of inv) { const hot = kindOf(k) === this.hot(); opts.push({ label: `➕ ${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} (you have ${n})${hot ? ' 🔥' : ''}`, hint: `Sells for ${fmtMoney(this.price(k))}${hot ? ' – in demand this week!' : ''} · right: add up to five`, fn: () => { this.stock(p, k, 1); this.open(p, sel); }, alt: () => { this.stock(p, k, 5); this.open(p, sel); } }); }
    if (!s.open) opts.push({ label: '🔔 Open for business', disabled: !Object.keys(s.items).length, hint: 'Stay near the stall – shoppers come to you.', fn: () => { s.open = true; g.dialogue.close(p); g.toast(null, `🧺 ${p.name}'s stall is open on the plaza!`); this.spawnT = 2; } });
    else opts.push({ label: '🧹 Close up early', fn: () => { this.close(); g.dialogue.close(p); } });
    opts.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Your market stall', sub: `${WEEKDAYS[MARKET_DAY]} market · until 2 pm`, sel: Math.min(sel, opts.length - 1), options: opts,
      text: `In demand this week: ${this.hotName()} (+40%). Up to six kinds of goods, five of each. ${s.open ? `Sold ${s.sold} so far · ${fmtMoney(s.earned)}.` : 'Stock up, pick your prices, then open.'}` };
  }
  stock(p, k, n) { const s = this.stall; n = Math.min(n, p.rec.inv[k] || 0, 5 - (s.items[k] || 0)); if (n <= 0) return; p.give(k, -n); s.items[k] = (s.items[k] || 0) + n; s.by[k] = p.slot; this.dress(); }
  unstock(p, k, n) { const s = this.stall; n = Math.min(n, s.items[k] || 0); if (n <= 0) return; p.give(k, n); s.items[k] -= n; if (!s.items[k]) delete s.items[k]; this.dress(); }
  dress() {
    const gr = this.goodsRoot; while (gr.children.length) gr.remove(gr.children[0]);
    const keys = Object.keys(this.goods ? this.goods.items : {});
    keys.forEach((k, i) => { const o = exhibit(k), x = -1.0 + (i % 6) * 0.4; o.position.set(x, 0, 0.12); o.scale.setScalar(1.25); gr.add(o); for (let j = 1; j < Math.min(3, this.goods.items[k]); j++) { const o2 = exhibit(k); o2.position.set(x + 0.08 * j, 0, -0.15 + 0.06 * j); o2.scale.setScalar(1.1); gr.add(o2); } });
  }
  close() {
    const g = this.game, s = this.goods; if (!s) return;
    for (const c of this.queue) this.leave(c);
    this.queue = [];
    for (const [k, n] of Object.entries(s.items)) { const back = g.players[s.by[k]] || g.players.find(Boolean); if (back) back.give(k, n); }
    if (s.open && s.sold) { const d = this.data; d.days++; d.best = Math.max(d.best, s.earned); g.banner(null, 'Market Day wrapped up', `Sold ${s.sold} · ${fmtMoney(s.earned)} taken${s.served.length ? ` · ${[...new Set(s.served)].slice(0, 4).join(', ')} came by` : ''}`); }
    s.items = {}; s.open = false; this.dress();
  }
  // ------------------------------------------------------------------ shoppers
  pool() { const g = this.game, busy = new Set(this.queue.map((c) => c.n)); return g.npcs.list.filter((n) => !n.away && !n.companion && !n.eventDest && !busy.has(n) && !(g.gatherings && g.gatherings.busy(n)) && !g.npcs.rec(n.id).employer); }
  spawn() {
    const g = this.game, s = this.stall, keys = Object.keys(s.items); if (!keys.length) return;
    const n = pick(Math.random, this.pool()); if (!n) return;
    const hot = keys.filter((k) => kindOf(k) === this.hot()), liked = keys.filter((k) => (n.def.likes || []).includes(k));
    const want = liked.length && Math.random() < 0.7 ? pick(Math.random, liked) : hot.length && Math.random() < 0.6 ? pick(Math.random, hot) : pick(Math.random, keys);
    if (!n.visible || n.loc !== 'world') { const hb = g.world.buildings[n.def.home] || g.world.buildings.hall; n.loc = 'world'; n.pos.set(hb.door.x, g.world.height(hb.door.x, hb.door.z), hb.door.z); n.visible = true; n.ch.root.visible = true; }
    const spot = this.front(this.queue.length);
    n.eventDest = { x: spot.x, z: spot.z, loc: 'world', faceYaw: Math.atan2(SX - spot.x, SZ - spot.z) }; n.dest = n.eventDest; n.wpt = null;
    this.queue.push({ n, want, wait: 0, ready: false, liked: liked.includes(want) });
  }
  leave(c, happy) { const g = this.game; c.n.eventDest = null; g.npcs.resume(c.n); if (happy === false) { c.n.ch.face.expression = 'sad'; c.n.exprT = 2; } }
  serve(p) {
    const g = this.game, s = this.stall, c = this.queue[0]; if (!c || !c.ready) return;
    if (!s.items[c.want]) { g.toast(p, `${short(c.n)} wanted ${ITEMS[c.want].name}, but it's sold out.`); this.queue.shift(); this.leave(c, false); return; }
    const M_ = MOODS[s.mood], full = this.price(c.want);
    const r = Math.random(), buyP = M_.buy + (c.liked ? 0.15 : 0) + (kindOf(c.want) === this.hot() ? 0.1 : 0);
    if (r < M_.haggle && !c.haggled) {
      c.haggled = true; p.yaw = Math.atan2(c.n.pos.x - p.pos.x, c.n.pos.z - p.pos.z); p.anim.play('think', 1.6); c.n.anim.play('gesture', 1.6);
      const offer = Math.max(1, Math.round(full * (0.7 + Math.random() * 0.15)));
      p.dialog = { kind: 'shop', title: `${short(c.n)} haggles`, sub: ITEMS[c.want].name, sel: 0, text: `“${pick(Math.random, ['Would you take', 'How about', 'I could do', 'Go on –'])} ${fmtMoney(offer)}?”`, options: [
        { label: `🤝 Accept ${fmtMoney(offer)}`, fn: () => { g.dialogue.close(p); this.sell(p, c, offer, 0.4); } },
        { label: `✋ Hold firm at ${fmtMoney(full)}`, hint: 'They might pay… or walk away.', fn: () => { g.dialogue.close(p); if (Math.random() < 0.5) { g.toast(p, `${short(c.n)} sighs and pays full price.`); this.sell(p, c, full, 0); } else { g.toast(p, `${short(c.n)} shakes their head and wanders off.`); this.queue.shift(); this.leave(c, false); } } },
      ] };
      return;
    }
    if (r > buyP + M_.haggle) { g.toast(p, `${short(c.n)} looks at the price… and puts it back.`); this.queue.shift(); this.leave(c, false); return; }
    this.sell(p, c, full, M_.friend);
  }
  sell(p, c, amount, friend) {
    const g = this.game, s = this.stall, k = c.want;
    s.items[k]--; if (!s.items[k]) delete s.items[k]; this.dress();
    s.sold++; s.earned += amount; s.served.push(short(c.n)); const d = this.data; d.sold++; d.earned += amount;
    g.addFunds(amount, `Sold ${ITEMS[k].name}`); g.audio.sfx('coin');
    // hand it over across the counter in a paper parcel
    p.yaw = Math.atan2(c.n.pos.x - p.pos.x, c.n.pos.z - p.pos.z); p.holdFor('parcel', 1.0); p.anim.play('pulse', 0.9);
    if (friend > 0) g.npcs.befriend(c.n.id, p.slot, friend + (c.liked ? 0.6 : 0));
    if (c.liked) g.toast(p, `💛 ${short(c.n)} loves ${ITEMS[k].name}!`);
    const n = c.n; n.anim.play('interact', 0.6); setTimeout(() => { n.anim.play('celebrate', 1.2); }, 600); n.ch.face.expression = 'happy'; n.exprT = 2;
    if (g.cozy) g.cozy.tick('market');
    this.queue.shift(); this.leave(c, true);
    if (!Object.keys(s.items).length) { g.toast(null, '🧺 Sold out! The stall is empty.'); }
  }
  update(dt) {
    const g = this.game; this.t += dt;
    if (this.goods && this.goods.day === g.state.day && (this.goods.open || Object.keys(this.goods.items).length) && !this.live()) this.close();
    const s = this.goods; if (!s || !s.open || !this.live()) return;
    const near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - SX, p.pos.z - SZ) < 9);
    if (near && Object.keys(s.items).length && this.queue.length < 3) { this.spawnT -= dt; if (this.spawnT <= 0) { this.spawnT = 7 + Math.random() * 7; this.spawn(); } }
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const c = this.queue[i], n = c.n, sp = this.front(i);
      if (n.eventDest && (Math.abs(n.eventDest.x - sp.x) > 0.01 || Math.abs(n.eventDest.z - sp.z) > 0.01)) { n.eventDest = { x: sp.x, z: sp.z, loc: 'world', faceYaw: Math.atan2(SX - sp.x, SZ - sp.z) }; n.dest = n.eventDest; }
      const at = Math.hypot(n.pos.x - sp.x, n.pos.z - sp.z) < 1.4;
      if (at) { c.ready = true; c.wait += dt; if (!n.anim.action && Math.random() < dt * 0.2) n.anim.play(pick(Math.random, ['think', 'nod', 'gesture']), 1.4); }
      if (c.wait > (i === 0 ? 30 : 60) || (!at && (c.travel = (c.travel || 0) + dt) > 50)) { this.queue.splice(i, 1); this.leave(c, false); if (near) g.toast(null, `${short(n)} got tired of waiting.`); }
    }
  }
  /** Today-tab row. */
  todayRow() {
    const g = this.game, day = g.state.day, w = weekday(day), until = (MARKET_DAY - w + 7) % 7;
    if (until === 0) return { label: `🧺 Market Day today, 8 am – 2 pm`, sub: `Set up your stall on the plaza by the fountain. In demand: ${this.hotName(day)} (+40%).` };
    return { label: `🧺 Market Day ${until === 1 ? 'tomorrow' : `on ${WEEKDAYS[MARKET_DAY]}`}`, sub: `In demand this week: ${this.hotName(day + until)}. Gather some to sell.` };
  }
}
