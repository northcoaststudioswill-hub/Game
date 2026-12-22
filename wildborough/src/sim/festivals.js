// Seasonal festivals: on the 3rd of every month (a Windsday; months are a week long) the plaza holds a fair from 9am to 6pm, with bunting, a judge's
// booth and the residents out in force. Each season has its own contest, and both players enter together as team
// Brightwater against a handful of residents:
//   Bloom  · Blossom Fair     – show your three best finds or produce (in-season things impress the judge)
//   Sunhigh· Fishing Derby    – register, then every fish you land before 6pm counts
//   Ember  · Harvest Supper   – bring two dishes from the stove (seasonal ingredients score extra)
//   Mist   · Frostlight Hunt  – twelve frost lanterns are hidden around town; find as many as you can
// At 6pm Mayor Hollis announces the results: money for the top three, a keepsake for the winners, friendship all round.
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, sphere, cyl } from '../gen/geo.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/recipes.js';
import { NPC_BY_ID } from '../data/npcs.js';
import { icon } from '../ui/icons.js';
import { dateOf, MONTHS, MONTH_LEN } from './calendar.js';
import { rng, dist, fmtMoney, nWord } from '../core/util.js';
import { firstName } from '../core/names.js';

export const FEST_DATE = 3, FEST_HOURS = [9, 18];
const PLAZA = { x: 6, z: 10 }, BOOTH = { x: 17, z: 3 };
export const FESTIVALS = [
  { id: 'blossom', name: 'Blossom Fair', icon: '🌸', colors: ['blush', 'cream', 'mint', 'butter'], prize: 'decor_fair_rosette',
    how: 'Show the judge your three best finds or produce. Things in season impress most.', rivals: [['juno', 70, 120], ['bettina', 55, 105], ['agnes', 45, 95], ['pim', 35, 80]] },
  { id: 'derby', name: 'Fishing Derby', icon: '🎣', colors: ['sky', 'butter', 'coral', 'white'], prize: 'decor_derby_cup',
    how: 'Register at the booth, then every fish either of you lands before 6pm counts. Rarer fish count for more.', rivals: [['rosalind', 90, 150], ['dash', 50, 100], ['marlo', 40, 90], ['kit', 25, 70]] },
  { id: 'supper', name: 'Harvest Supper', icon: '🍂', colors: ['rust', 'mustard', 'terracotta', 'cream'], prize: 'decor_harvest_ladle',
    how: 'Bring two dishes from the Brightwater stove. Dishes made with seasonal ingredients score extra.', rivals: [['teddy', 110, 160], ['bettina', 90, 150], ['oona', 60, 120], ['hollis', 40, 90]] },
  { id: 'frost', name: 'Frostlight Hunt', icon: '❄️', colors: ['sky', 'white', 'lilac', 'mint'], prize: 'decor_frost_star',
    how: 'Twelve frost lanterns are hidden around town. Find as many as you can before 6pm.', rivals: [['kit', 50, 90], ['dash', 40, 80], ['sable', 40, 80], ['pim', 20, 60]] },
];
const PRIZES = [250, 120, 60];

const inSeason = (id, m) => { const it = ITEMS[id]; if (!it) return false; if (it.season === m) return true; const S = { strawbell: 0, sunmelon: 1, squash: 2, frostkale: 3, petalperch: 0, sunfish: 1, amberjack: 2, icefin: 3 }; return S[id] === m; };

/** The festival held on a day, or null. */
export function festivalOn(day) { const c = dateOf(day); return c.date === FEST_DATE ? FESTIVALS[c.month] : null; }
/** Next festival day on or after `day`. */
export function nextFestival(day) { for (let d = day; d < day + MONTH_LEN * 4 + 1; d++) if (festivalOn(d)) return d; return null; }

export class Festivals {
  constructor(game) {
    this.game = game; this.fair = null;
    game.bus.on('newDay', (d) => this.morning(d));
    game.bus.on('fishCaught', ({ id }) => this.onFish(id));
    game.interactions.add({ id: 'fest_booth', pos: () => (this.fair ? { x: BOOTH.x, y: this.fair.y, z: BOOTH.z } : null), r: 3, prio: 1.2,
      label: () => `${this.today.icon} ${this.today.name}: talk to the judge`, act: (p) => this.booth(p) });
  }
  get st() { const s = this.game.state; return s.fest || (s.fest = { day: 0, score: 0, joined: false, entries: [], found: {}, result: null, history: {} }); }
  get today() { return festivalOn(this.game.state.day); }
  open() { const h = this.game.state.hour; return !!this.today && h >= FEST_HOURS[0] && h < FEST_HOURS[1]; }
  /** Today's record, reset when a new festival day starts. */
  rec() { const st = this.st, d = this.game.state.day; st.history = st.history || {}; if (st.day !== d) Object.assign(st, { day: d, score: 0, joined: false, entries: [], found: {}, result: null, told: false }); return st; }
  morning(day) {
    const g = this.game, f = festivalOn(day);
    if (f) g.toast(null, `${f.icon} Today: the ${f.name} at the plaza, 9am–6pm! ${f.how}`, 'big');
    else { const n = nextFestival(day); if (n === day + 2 && g.mail) { const nf = festivalOn(n); g.mail.send({ from: NPC_BY_ID.hollis ? NPC_BY_ID.hollis.name : 'The Mayor', npc: 'hollis', subject: `You're invited: the ${nf.name}`, text: `The ${nf.name} is the day after tomorrow at the plaza, from nine until six. ${nf.how} Team Brightwater is expected! There are prizes, and I'm told the bunting is new. — Mayor Hollis`, gift: null }); } }
  }
  /** Residents' scores: where they'll end up is fixed per festival day, and they climb towards it as the day goes on. */
  rivals() { const h = this.game.state.hour, k = Math.min(1, Math.max(0.12, (h - 9) / 8.4)), f = this.today, r = rng(this.game.state.day * 61 + 5); return f.rivals.map(([id, a, b]) => ({ id, name: firstName(id), score: Math.round((a + r() * (b - a)) * k) })).sort((x, y) => y.score - x.score); }
  standings() { const st = this.rec(); return [...this.rivals(), { id: 'us', name: 'Team Brightwater', score: st.score, us: true }].sort((a, b) => b.score - a.score || (a.us ? -1 : 1)); }
  update(dt) {
    const g = this.game, open = this.open(), st0 = this.rec();
    if (st0.told && !st0.result && st0.joined && !(g.gatherings && g.gatherings.cer) && g.state.hour >= FEST_HOURS[1]) st0.told = false; // (the game was closed halfway through the results)
    if (this.fair && this.fair.day !== g.state.day) this.teardown();
    if (open && !this.fair) this.build();
    if (!open && this.fair && (g.state.hour >= FEST_HOURS[1] + 0.45 || g.state.hour < FEST_HOURS[0])) this.teardown(); // (the stalls stay up for the results)
    const st = this.rec();
    if (this.today && !st.result && !st.told && g.state.hour >= FEST_HOURS[1]) {
      // in the crowd? Then the Mayor reads them out. Otherwise you hear about it
      if (this.fair && g.gatherings && g.players.some((p) => p && p.loc === 'world' && dist(p.pos.x, p.pos.z, BOOTH.x, BOOTH.z) < 28)) { st.told = true; const joined = st.joined; g.gatherings.results(this.standings(), () => { if (joined && !st.result) this.results(); }); }
      else if (st.joined) this.results(); else st.told = true;
    }
    if (!this.fair) return;
    this.fair.t += dt;
    for (const [i, b] of this.fair.balloons.entries()) b.position.y = b.userData.y + Math.sin(this.fair.t * 0.9 + i) * 0.25;
    for (const l of this.fair.lanterns) if (l.obj) { l.obj.rotation.y += dt; l.obj.position.y = l.y + 0.6 + Math.sin(this.fair.t * 2 + l.x) * 0.12; }
    // arriving at the fair: the town notices
    for (const p of g.players) if (p && p.loc === 'world' && !this.fair.seen[p.slot] && dist(p.pos.x, p.pos.z, PLAZA.x, PLAZA.z) < 22) {
      this.fair.seen[p.slot] = true; if (g.standing) g.standing.add(2); else g.state.reputation = (g.state.reputation || 0) + 2;
      g.toast(p, `${this.today.icon} Welcome to the ${this.today.name}! The judge's booth is by the fountain. (+Reputation)`, 'big');
      g.npcs.rememberAll(`${p.name} came to the ${this.today.name}`, (n) => n.visible && dist(n.pos.x, n.pos.z, PLAZA.x, PLAZA.z) < 30);
    }
  }
  build() {
    const g = this.game, f = this.today, root = group(g.scene), y = g.world.height(BOOTH.x, BOOTH.z);
    const stall = createProp('stall', { color: f.colors[0] }); stall.position.set(BOOTH.x, y, BOOTH.z); stall.rotation.y = Math.atan2(PLAZA.x - BOOTH.x, PLAZA.z - BOOTH.z); root.add(stall);
    const masts = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, x = PLAZA.x + Math.cos(a) * 15, z = PLAZA.z + Math.sin(a) * 15, m = createProp('mast', { color: f.colors[i % f.colors.length] }); m.position.set(x, g.world.height(x, z), z); root.add(m); masts.push(m); }
    for (let i = 0; i < 6; i++) { const a = masts[i], b = masts[(i + 1) % 6], bt = createProp('bunting', { to: [b.position.x - a.position.x, b.position.y - a.position.y, b.position.z - a.position.z], colors: f.colors, y0: 4.6 }); bt.position.copy(a.position); root.add(bt); }
    const balloons = [];
    for (let i = 0; i < 10; i++) { const a = i * 0.63, x = BOOTH.x + Math.cos(a) * 1.4, z = BOOTH.z + Math.sin(a) * 1.0, by = y + 3.2 + (i % 3) * 0.4; const bl = group(root, { p: [x, by, z] }); bl.userData.y = by; part(bl, sphere(0.32, 12, 10), M('enamel', f.colors[i % f.colors.length]), { s: [1, 1.2, 1], cast: false }); part(bl, cyl(0.006, 0.006, 1.6, 3), M('porcelain', 'white'), { p: [0, -1.1, 0], cast: false }); balloons.push(bl); }
    this.fair = { root, y, balloons, lanterns: [], seen: {}, crowdT: 0, t: 0, day: g.state.day };
    if (f.id === 'frost') this.hideLanterns();
    this.fair.cols = g.gatherings ? g.gatherings.dress(root, f) : [];
  }
  teardown() {
    const g = this.game;
    for (const l of this.fair.lanterns) g.interactions.remove('frostlantern_' + l.i);
    for (const c of this.fair.cols || []) g.world.col.remove(c);
    g.scene.remove(this.fair.root); this.fair = null;
  }
  // ---- Frostlight Hunt: twelve lanterns hidden in a ring of town, the same for both players
  hideLanterns() {
    const g = this.game, st = this.rec(), r = rng(g.state.day * 17 + 3), w = g.world;
    let i = 0, tries = 0;
    while (i < 12 && tries++ < 400) {
      const a = r() * Math.PI * 2, d = 22 + r() * 55, x = PLAZA.x + Math.cos(a) * d, z = PLAZA.z + Math.sin(a) * d, h = w.height(x, z);
      if (h < 0.8 || w.terrain.isRoad(x, z) || (w.ground && w.ground.blocked && w.ground.blocked(x, z))) continue;
      const l = { i, x, z, y: h }; this.fair.lanterns.push(l);
      if (!st.found[i]) this.placeLantern(l);
      i++;
    }
  }
  placeLantern(l) {
    const g = this.game, o = group(this.fair.root, { p: [l.x, l.y + 0.6, l.z] });
    part(o, sphere(0.28, 12, 10), glowM('glow', 'frostlantern'), { s: [1, 1.25, 1], cast: false });
    part(o, cyl(0.16, 0.2, 0.08, 10), M('brass'), { p: [0, -0.36, 0], cast: false }); part(o, cyl(0.12, 0.16, 0.06, 10), M('brass'), { p: [0, 0.36, 0], cast: false });
    l.obj = o;
    g.interactions.add({ id: 'frostlantern_' + l.i, pos: { x: l.x, y: l.y, z: l.z }, r: 2, prio: 1, label: () => 'Collect the frost lantern', act: (p) => this.collect(p, l) });
  }
  collect(p, l) {
    const g = this.game, st = this.rec(); if (st.found[l.i] || !this.open()) return;
    st.found[l.i] = p.slot + 1; st.joined = true; st.score += 10;
    g.interactions.remove('frostlantern_' + l.i); if (l.obj) { this.fair.root.remove(l.obj); l.obj = null; }
    const n = Object.keys(st.found).length;
    g.audio.sfx('chime', p.pos); p.anim.play('interact', 0.6);
    g.toast(null, `❄️ ${p.name} found a frost lantern! ${n}/12 · team score ${st.score}`);
  }
  // ---- Fishing Derby
  onFish(id) {
    const st = this.rec(); if (!this.today || this.today.id !== 'derby' || !st.joined || !this.open()) return;
    const pts = (ITEMS[id] ? ITEMS[id].value : 10) + (inSeason(id, 1) ? 10 : 0);
    st.score += pts; st.entries.push(id);
    this.game.toast(null, `🎣 Derby: ${ITEMS[id] ? ITEMS[id].name : id} +${pts} · team score ${st.score}`);
  }
  // ---- the judge's booth
  booth(p) {
    const g = this.game, f = this.today, st = this.rec(), D = g.dialogue, judge = NPC_BY_ID.hollis ? NPC_BY_ID.hollis.name : 'The Mayor';
    if (!f) return;
    const o = [], m = dateOf(g.state.day).month;
    const board = this.standings().map((s, i) => `${i + 1}. ${s.name} ${s.score}`).join(' · ');
    let text = `${f.how}`;
    if (st.result) text = `Results are in! ${board}`;
    else if (f.id === 'blossom' || f.id === 'supper') {
      const want = f.id === 'blossom' ? 3 : 2, ok = (k) => ITEMS[k] && (f.id === 'blossom' ? (ITEMS[k].forage || ITEMS[k].produce || k === 'lanternbloom') : RECIPES[k]);
      text += ` Entered so far: ${st.entries.length ? st.entries.map((k) => ITEMS[k].name).join(', ') : 'nothing yet'} (${st.entries.length}/${want}).`;
      if (st.entries.length < want) {
        const have = Object.keys(p.rec.inv).filter((k) => p.rec.inv[k] > 0 && ok(k) && !st.entries.includes(k));
        have.sort((a, b) => this.points(b, m) - this.points(a, m));
        for (const k of have.slice(0, 6)) o.push({ label: `${icon(ITEMS[k].icon, 18)} Enter ${ITEMS[k].name} <em>${this.points(k, m)} pts${inSeason(k, m) || this.seasonalDish(k, m) ? ' · in season!' : ''}</em>`, fn: () => this.enter(p, k) });
        if (!have.length) text += f.id === 'blossom' ? ' You have nothing to show yet – forage or harvest something!' : ' You have no dishes yet – cook at the Brightwater stove.';
      }
    } else if (f.id === 'derby') {
      if (!st.joined) o.push({ label: '🎣 Register team Brightwater for the derby', fn: () => { st.joined = true; g.toast(null, '🎣 Registered! Every fish either of you lands before 6pm counts.', 'big'); D.close(p); } });
      else text += ` Your catch so far: ${st.entries.length} fish, ${nWord(st.score, 'point')}.`;
    } else if (f.id === 'frost') text += ` Found so far: ${Object.keys(st.found).length}/12 (${nWord(st.score, 'point')}).`;
    if (!st.result) text += ` Standings: ${board}. Results at 6pm.`;
    o.push({ label: 'Thanks!', fn: () => D.close(p) });
    p.dialog = { kind: 'shop', title: `${f.icon} ${f.name}`, sub: `${judge} · judge`, text, sel: 0, options: o };
  }
  seasonalDish(k, m) { const r = RECIPES[k]; return !!(r && Object.keys(r.needs).some((i) => inSeason(i, m))); }
  points(k, m) {
    const v = ITEMS[k] ? ITEMS[k].value : 0;
    if (RECIPES[k]) return v + (this.seasonalDish(k, m) ? 25 : 0);
    return v + (inSeason(k, m) ? 20 : 0) + (k === 'lanternbloom' ? 10 : 0);
  }
  enter(p, k) {
    const g = this.game, st = this.rec(), m = dateOf(g.state.day).month;
    if (!p.hasItem(k, 1)) return;
    p.give(k, -1); st.entries.push(k); st.joined = true; const pts = this.points(k, m); st.score += pts;
    g.audio.sfx('pickup', p.pos);
    g.toast(null, `${this.today.icon} ${p.name} entered ${ITEMS[k].name}: +${pts} · team score ${st.score}`);
    this.booth(p);
  }
  results() {
    const g = this.game, f = this.today, st = this.rec(), S = this.standings(), place = S.findIndex((s) => s.us) + 1;
    st.result = place; st.history[f.id] = Math.min(st.history[f.id] || 9, place);
    const money = PRIZES[place - 1] || 20; g.state.funds += money;
    const ord = ['1st', '2nd', '3rd', '4th', '5th'][place - 1];
    const winner = S[0].us ? 'Team Brightwater' : S[0].name;
    for (const p of g.players) if (p) {
      g.banner(p, `${f.icon} ${f.name}: ${ord} place!`, `${winner} won with ${S[0].score}. You scored ${st.score}. Prize: ${fmtMoney(money)}${place === 1 ? ` and the ${ITEMS[f.prize].name}` : ''}.`);
      if (place === 1) p.give(f.prize, 1);
      p.rec.journal.unshift({ day: g.state.day, text: `${f.name}: we came ${ord}${place === 1 ? ' and won!' : '.'}` });
      for (const n of NPC_BY_ID ? Object.keys(NPC_BY_ID) : []) g.npcs.befriend(n, p.slot, place === 1 ? 0.4 : 0.2);
    }
    g.npcs.rememberAll(place === 1 ? `the Brightwater folk won the ${f.name}` : `the Brightwater folk entered the ${f.name}`);
    g.audio.sfx('fanfare');
    g.log(`${f.name}: ${ord} place.`);
  }
  on(day) { return festivalOn(day); }
  /** Calendar rows. */
  rows() {
    const st = this.st;
    return FESTIVALS.map((f, i) => ({ label: `${f.icon} ${f.name} · ${MONTHS[i]} ${FEST_DATE}`, sub: `${f.how}${st.history && st.history[f.id] ? ` Best: ${['1st', '2nd', '3rd', '4th', '5th'][st.history[f.id] - 1]} place.` : ''}` }));
  }
}
