// Hosting parties. Plan one for any house you own, from the Friends tab or a dining table: pick a kind of party,
// invite friends (residents and travellers you've befriended), choose the catering and when to start.
// Guests walk in, mingle, eat, dance, sit and gossip on their own, and each has three needs – company 💬, food 🍽️ and
// fun 🎉. Your job as host is to keep everyone happy for about three and a half minutes:
//   • talk to guests (chat, bring a plate, joke, dance together, introduce them, smooth over arguments)
//   • run the room from the party controls near the door (music, a toast, dessert, sparklers, order more food)
//   • mind the rivals – some residents don't get along
// Happy guests leave as better friends, bring gifts at two stars and up, and a three-star night is the talk of the town.
import * as THREE from 'three';
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere } from '../gen/geo.js';
import { FURNITURE } from './homedecor.js';
import { ITEMS } from '../data/items.js';
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { levelName } from './friends.js';
import { makeBubble, setBubble } from './bubbles.js';
import { clamp, dampAngle, rng, pick, fmtMoney, nWord } from '../core/util.js';
import { firstName } from '../core/names.js';

export const PARTY_TYPES = {
  tea: { icon: '🫖', name: 'Tea party', blurb: 'Gentle and chatty. Guests want company more than anything.', w: { soc: 1.35, food: 0.9, fun: 0.7 }, toast: 'Pour a round of tea' },
  dinner: { icon: '🍽️', name: 'Dinner party', blurb: 'Everyone gets hungry. Keep the table stocked.', w: { soc: 1, food: 1.45, fun: 0.8 }, toast: 'Raise a glass' },
  game: { icon: '🎲', name: 'Game night', blurb: 'Laughs and friendly rivalry. Fun fades fast.', w: { soc: 1, food: 0.9, fun: 1.35 }, toast: 'Call for the next round' },
  dance: { icon: '💃', name: 'Dance party', blurb: 'Put the music on. Guests are always looking for a dance.', w: { soc: 0.9, food: 0.8, fun: 1.65 }, toast: 'Call a last dance', music: true },
  birthday: { icon: '🎂', name: 'Birthday party', blurb: 'For a resident with a birthday this week. They are the guest of honour (and weigh double).', w: { soc: 1.1, food: 1, fun: 1.2 }, honour: true, toast: 'Sing happy birthday' },
  house: { icon: '🏡', name: 'Housewarming', blurb: 'Once per house. Guests who have a good time bring a gift for the new place.', w: { soc: 1, food: 1, fun: 1 }, once: true, toast: 'Say a few words about the house' },
};
export const CATERING = { snacks: { name: 'Snacks and lemonade', cost: 40, plates: 6 }, buffet: { name: 'Bakery buffet', cost: 110, plates: 12 }, feast: { name: 'Harbour feast', cost: 220, plates: 20 } };
const SEATS = { logBench: 0.05, stumpStool: 0, sofa: 0.05, sectional: 0.1, armchair: 0.05, chair: 0.03, pouf: 0, windowSeat: 0, wickerChair: 0.03, deckChair: 0.1, cosyRocker: 0.05, moonChair: 0.08 };
const TABLES = ['diningTable', 'table', 'counter2', 'sideTable'];
const DUR = 210, MAXG = 12;
const NO = ['has to work late', 'is under the weather', 'is visiting family', 'is elbow-deep in a repair', 'already promised the evening to someone', 'has lost the invitation (and the whole afternoon)', 'is stuck in a very long meeting'];
const TUNE = [0, 4, 7, 12, 9, 7, 4, 7, 5, 9, 12, 14, 12, 9, 7, 4];
const _w = new THREE.Vector3();
let G_ = null; const rival = (a, b) => { if (G_ && G_.bonds) return G_.bonds.rivals(a, b); const A = NPC_BY_ID[a], B = NPC_BY_ID[b]; return !!(A && B && ((A.relations && A.relations[b] === 'rival') || (B.relations && B.relations[a] === 'rival'))); };
const first = firstName;

export class Parties {
  constructor(game) {
    G_ = game;
    this.game = game; this.party = null; this.pl = {};
    for (let i = 0; i < MAXG; i++) game.interactions.add({ id: 'party_g' + i, get loc() { return game.parties.party ? game.parties.party.loc : '-'; },
      pos: () => { const P = this.party, G = P && P.guests[i]; return G && G.shown ? { x: P.o.x + G.pos.x, y: 0, z: P.o.z + G.pos.z } : null; }, r: 2.3, prio: 1.2,
      label: () => { const G = this.party && this.party.guests[i]; return G ? `${G.arguing > 0 ? '💢 ' : ''}Talk to ${G.P.first}${G.honour ? ' (guest of honour)' : ''}` : null; }, act: (p) => this.guestMenu(p, this.party.guests[i]) });
    game.interactions.add({ id: 'party_host', get loc() { return game.parties.party ? game.parties.party.loc : '-'; }, pos: () => { const P = this.party; return P ? { x: P.o.x + P.hostSpot.x, y: 0, z: P.o.z + P.hostSpot.z } : null; }, r: 1.9, prio: 1.1,
      label: () => '🎉 Party controls', act: (p) => this.hostMenu(p) });
  }
  get data() { const st = this.game.state, d = st.parties || (st.parties = {}); d.done = d.done || 0; d.best = d.best || 0; d.byHouse = d.byHouse || {}; d.last = d.last ?? -1; d.stars3 = d.stars3 || 0; return d; }
  at(loc) { return this.party && this.party.loc === loc ? this.party : null; }
  summary() { const d = this.data, s = d.sched; return `${d.done} parties thrown${d.best ? ` · best ${'★'.repeat(d.best)}` : ''}${s ? ` · tonight: ${PARTY_TYPES[s.type].name} at ${this.game.houses.name(s.loc)}, 7 pm` : ''}`; }
  capacity(loc) { const D = this.game.houses.decorAt(loc).D; return Math.min(MAXG, Math.max(4, Math.floor(D.w * D.d / 22))); }
  friendsOf(p) {
    const F = this.game.friends, out = [];
    for (const n of NPCS) { const f = F.f(n.id, p.slot); if (f >= 1) out.push({ id: n.id, f }); }
    for (const v of F.vis) { const f = F.f(v.id, p.slot); if (f >= 1) out.push({ id: v.id, f }); }
    return out.sort((a, b) => b.f - a.f);
  }
  birthdaysSoon() { const g = this.game, out = []; for (let k = 0; k < 7; k++) for (const id of g.calendar.birthdayOn(g.state.day + k)) out.push([id, k]); return out; }
  // ------------------------------------------------------------ planning
  fromDevice(p) {
    const g = this.game; g.device.close(p);
    const here = g.houses.decorAt(p.loc);
    if (here && g.houses.owns(p.loc)) { this.plan(p, p.loc); return; }
    const own = g.houses.ownedIds();
    p.dialog = { kind: 'shop', title: 'Host a party', sub: 'Which house?', sel: 0, text: 'Pick the house to open up. You can plan for tonight from anywhere.', options: [...own.map((id) => ({ label: `${id === 'home' ? '🏠' : '🏡'} ${g.houses.name(id)} · room for ${this.capacity(id)}`, fn: () => this.plan(p, id) })), { label: 'Cancel', fn: () => g.dialogue.close(p) }] };
  }
  plan(p, loc) {
    const g = this.game, d = this.data;
    if (this.party) { g.toast(p, 'A party is already underway.'); return; }
    if (d.sched) { g.toast(p, `You already have a party planned for tonight at ${g.houses.name(d.sched.loc)}.`); return; }
    if (d.last === g.state.day) { g.toast(p, 'One party a day is plenty. The washing-up alone…'); return; }
    this.pl[p.slot] = { loc, type: 'tea', sel: new Set(), cater: 'buffet', meals: true, when: 'now', honour: null };
    this.stepType(p);
  }
  stepType(p) {
    const g = this.game, S = this.pl[p.slot], soon = this.birthdaysSoon(), d = this.data;
    const opts = Object.entries(PARTY_TYPES).map(([k, T]) => {
      let off = null, hint = T.blurb;
      if (T.honour && !soon.length) off = 'No birthdays in the next week';
      if (T.honour && soon.length) hint = `${T.blurb} Coming up: ${soon.map(([id, k2]) => `${first(NPC_BY_ID[id].name)} (${k2 ? `in ${k2} day${k2 > 1 ? 's' : ''}` : 'today'})`).join(', ')}.`;
      if (T.once && d.byHouse[S.loc]) off = 'You\'ve already had one here';
      return { label: `${T.icon} ${T.name}${off ? ` – ${off}` : ''}`, hint, disabled: !!off, fn: () => { S.type = k; S.honour = T.honour ? soon[0][0] : null; if (S.honour) S.sel.add(S.honour); this.stepGuests(p); } };
    });
    opts.push({ label: 'Cancel', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Host a party', sub: `${g.houses.name(S.loc)} · room for ${this.capacity(S.loc)}`, sel: 0, options: opts, text: 'What kind of evening do you have in mind?' };
  }
  stepGuests(p, sel = 0) {
    const g = this.game, S = this.pl[p.slot], F = g.friends, cap = this.capacity(S.loc), T = PARTY_TYPES[S.type], list = this.friendsOf(p);
    const opts = [{ label: `✅ Next: catering (${S.sel.size} invited)`, disabled: !S.sel.size, fn: () => this.stepFood(p) }];
    opts.push({ label: '🤝 Invite every friend (♥♥♥ or more)', fn: () => { for (const x of list) if (x.f >= 4 && S.sel.size < cap) S.sel.add(x.id); this.stepGuests(p, p.dialog.sel); } });
    opts.push({ label: '🧹 Clear the list', fn: () => { S.sel.clear(); if (S.honour) S.sel.add(S.honour); this.stepGuests(p, p.dialog.sel); } });
    for (const x of list) {
      const P = F.person(x.id), on = S.sel.has(x.id), locked = x.id === S.honour, hearts = '♥'.repeat(Math.floor(x.f / 2));
      opts.push({ label: `${on ? '☑' : '☐'} ${P.first}${P.visitor ? ' 🧳' : ''} ${hearts} · ${levelName(x.f)}${locked ? ' · guest of honour' : ''}`, disabled: locked || (!on && S.sel.size >= cap), hint: P.visitor ? 'A traveller – they\'ll make the trip.' : '',
        fn: () => { on ? S.sel.delete(x.id) : S.sel.add(x.id); this.stepGuests(p, p.dialog.sel); } });
    }
    if (!list.length) opts.push({ label: 'You haven\'t met anyone you can invite yet', disabled: true, fn: () => {} });
    opts.push({ label: '‹ Back', fn: () => this.stepType(p) });
    p.dialog = { kind: 'shop', title: `${T.icon} ${T.name}`, sub: `Guest list · ${S.sel.size}/${cap}`, sel, options: opts, text: 'Invite anyone you\'ve become acquainted with (♥ or more). Closer friends are more likely to come – and more forgiving.' };
  }
  stepFood(p) {
    const g = this.game, S = this.pl[p.slot], meals = this.mealCount(p);
    const opts = Object.entries(CATERING).map(([k, C]) => ({ label: `🍰 ${C.name} · ${fmtMoney(C.cost)}`, hint: `${C.plates} plates${S.meals && meals ? ` + ${Math.min(3, meals) * 3} from your meals` : ''}`, disabled: g.state.funds < C.cost, fn: () => { S.cater = k; this.stepWhen(p); } }));
    opts.push({ label: `${S.meals ? '☑' : '☐'} Add my cooked meals (${meals}, up to 3 · +3 plates each)`, disabled: !meals, fn: () => { S.meals = !S.meals; this.stepFood(p); p.dialog.sel = opts.length - 2; } });
    opts.push({ label: '‹ Back', fn: () => this.stepGuests(p) });
    p.dialog = { kind: 'shop', title: 'Catering', sub: `${S.sel.size} guests`, sel: 0, options: opts, text: 'A guest eats about two plates over the evening. Order more mid-party if you run short.' };
  }
  mealCount(p) { const g = this.game; return Object.keys(ITEMS).filter((k) => ITEMS[k].meal).reduce((a, k) => a + g.kitchen.have(p, k), 0); }
  stepWhen(p) {
    const g = this.game, S = this.pl[p.slot], h = g.state.hour, C = CATERING[S.cater];
    const opts = [{ label: '🔔 Open the doors now', fn: () => this.confirm(p, 'now') }];
    if (h < 18) opts.push({ label: '🌆 This evening at 7 pm', hint: 'Guests arrive on their own. The party only runs while you\'re inside.', fn: () => this.confirm(p, 'tonight') });
    opts.push({ label: '‹ Back', fn: () => this.stepFood(p) });
    p.dialog = { kind: 'shop', title: 'When?', sub: `${C.name} · ${S.sel.size} invited`, sel: 0, options: opts, text: 'Invitations go out as soon as you confirm.' };
  }
  rsvp(S, slot) {
    const g = this.game, F = g.friends, yes = [], no = [];
    for (const id of S.sel) {
      const f = F.f(id, slot), r = rng(g.state.day * 131 + [...id].reduce((a, c) => a + c.charCodeAt(0), 0))();
      const ok = id === S.honour || f >= 6 || r < clamp(0.45 + f * 0.1, 0.5, 1) * (F.isVisitor(id) ? 0.85 : 1);
      if (ok) yes.push(id); else no.push([id, NO[Math.floor(r * 997) % NO.length]]);
    }
    return { yes, no };
  }
  confirm(p, when) {
    const g = this.game, S = this.pl[p.slot], C = CATERING[S.cater], F = g.friends, R = this.rsvp(S, p.slot);
    if (!R.yes.length) { g.dialogue.close(p); g.toast(p, `Nobody could make it: ${R.no.map(([id, why]) => `${F.person(id).first} ${why}`).slice(0, 2).join('; ')}. Nothing was spent.`); return; }
    if (g.state.funds < C.cost) { g.toast(p, `Catering is ${fmtMoney(C.cost)}.`); return; }
    g.state.funds -= C.cost; let used = 0;
    if (S.meals) for (const k of Object.keys(ITEMS)) { if (!ITEMS[k].meal) continue; while (used < 3 && g.kitchen.have(p, k) > 0) { if (g.pantry && g.pantry.count(k) > 0) g.pantry.put(k, -1); else p.give(k, -1); used++; } }
    const spec = { loc: S.loc, type: S.type, ids: R.yes, honour: S.honour, plates: C.plates + used * 3, by: p.slot, day: g.state.day };
    const d = this.data; d.last = g.state.day;
    const txt = `${R.yes.length} coming: ${R.yes.map((id) => F.person(id).first).join(', ')}.${R.no.length ? ` Can\'t make it: ${R.no.map(([id, why]) => `${F.person(id).first} ${why}`).slice(0, 2).join('; ')}.` : ''}`;
    g.dialogue.close(p); g.audio.sfx('chime');
    if (when === 'now') { this.start(spec); g.banner(p, `${PARTY_TYPES[S.type].icon} ${PARTY_TYPES[S.type].name}`, `Invitations sent. ${txt}`); }
    else { d.sched = { ...spec, hour: 19 }; g.banner(p, `${PARTY_TYPES[S.type].icon} Planned for 7 pm`, `${txt} Guests will arrive at ${g.houses.name(S.loc)}.`); }
  }
  // ------------------------------------------------------------ the party itself
  free(x, z, r) {
    const P = this.party, D = P.D; if (Math.abs(x) > D.w / 2 - 0.7 || Math.abs(z) > D.d / 2 - 0.7) return false;
    for (const c of this.game.world.col.near(P.o.x + x, P.o.z + z, r + 3, P.loc)) {
      if (c.walkable) continue; const wx = P.o.x + x, wz = P.o.z + z;
      if (c.type === 'circle') { if (Math.hypot(wx - c.x, wz - c.z) < c.r + r) return false; continue; }
      const dx = wx - c.x, dz = wz - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      if (Math.hypot(lx - clamp(lx, -c.hx, c.hx), lz - clamp(lz, -c.hz, c.hz)) < r && c.y1 < 3.5) return false;
    }
    return true;
  }
  spot(cx, cz, rad, r = 0.5) { for (let k = 0; k < 14; k++) { const a = Math.random() * 6.28, rr = Math.random() * rad, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr; if (this.free(x, z, r)) return { x, z }; } return null; }
  start(spec) {
    const g = this.game, dec = g.houses.decorAt(spec.loc), D = dec.D, T = PARTY_TYPES[spec.type], o = dec.home.origin;
    const P = this.party = { ...spec, dec, D, o: o.clone(), T, t: 0, music: !!T.music, stock: spec.plates, guests: [], deco: null, flags: {}, hostSpot: { x: 2.4, z: D.d / 2 - 1.7 }, delivery: null, tick: 0, comps: [] };
    this.data.byHouse[spec.loc] = (this.data.byHouse[spec.loc] || 0) + 1;
    this.buildDeco(P);
    spec.ids.forEach((id, i) => this.addGuest(P, id, i));
    g.audio.sfx('chime'); g.toast(null, `🎉 ${T.name} at ${g.houses.name(spec.loc)} – the guests are arriving.`, 'big');
    for (const id of spec.ids) if (!g.friends.isVisitor(id)) { const n = g.npcs.byId[id]; n.away = true; n.companion = false; const c = g.friends.comps.find((x) => x.n === n); if (c) g.friends.end(c, 'late'); }
  }
  addGuest(P, id, i) {
    const g = this.game, Pp = g.friends.person(id), ch = createCharacter({ ...Pp.look, name: Pp.name });
    P.dec.root.add(ch.root); ch.root.visible = false;
    const w = P.T.w, tr = (Pp.def && Pp.def.traits) || [];
    const G = { id, P: Pp, ch, anim: new Animator(ch), pos: new THREE.Vector3(0, 0, P.D.d / 2 - 0.5), yaw: Math.PI, speed: 0, state: 'enter', goal: null, t: 0, delay: 1 + i * 1.6, shown: false, honour: id === P.honour, seat: null, sitting: false,
      needs: { soc: 0.75, food: 0.55, fun: 0.6 }, rate: { soc: 0.0105 * w.soc * (tr.includes('chatty') ? 1.5 : tr.includes('shy') ? 0.65 : 1), food: 0.0085 * w.food * (Pp.ints && Pp.ints.includes('food') ? 1.4 : 1), fun: 0.0095 * w.fun * (tr.includes('energetic') || tr.includes('excitable') ? 1.4 : 1) },
      moodSum: 0, moodT: 0, arguing: 0, calm: 0, cd: { chat: 0, joke: 0, dance: 0, plate: 0 }, bubble: makeBubble(0.75), stuck: 0, said: 0, near: new Map() };
    G.bubble.position.set(0, 2.45, 0); ch.root.add(G.bubble);
    P.guests.push(G);
  }
  buildDeco(P) {
    const g = this.game, D = P.D, dec = P.dec, cols = ['coral', 'mustard', 'teal', 'plum', 'mint', 'sky', 'rose'];
    const deco = P.deco = group(dec.root, { name: 'party' });
    for (const [x, z] of [[-D.w / 2 + 0.7, -D.d / 2 + 0.7], [D.w / 2 - 0.7, -D.d / 2 + 0.7], [-D.w / 2 + 0.7, D.d / 2 - 1.2], [D.w / 2 - 0.7, D.d / 2 - 1.2], [0, -D.d / 2 + 0.6]]) {
      const cl = group(deco, { p: [x, 0, z] });
      for (let i = 0; i < 6; i++) { const a = i * 1.1, hh = 2.5 + (i % 3) * 0.3; part(cl, sphere(0.23, 12, 10), M('enamel', cols[(i + Math.floor(x * 3)) % cols.length], 'bl'), { p: [Math.cos(a) * 0.18, hh, Math.sin(a) * 0.18], s: [1, 1.18, 1], cast: false }); part(cl, cyl(0.004, 0.004, hh - 0.2, 3), M('brass'), { p: [Math.cos(a) * 0.09, (hh - 0.2) / 2, Math.sin(a) * 0.09], cast: false }); }
      part(cl, cyl(0.1, 0.12, 0.08, 10), M('darkMetal'), { p: [0, 0.04, 0] });
    }
    for (let line = 0; line < 2; line++) { const z = (line ? 1 : -1) * D.d / 4; for (let i = 0; i < 16; i++) { const t = i / 15, x = -D.w / 2 + 0.6 + t * (D.w - 1.2); part(deco, roundedBox(0.26, 0.3, 0.015, 0.02), M('ceramic', cols[(i + line * 2) % cols.length], 'fl'), { p: [x, D.h - 0.35 - Math.sin(t * Math.PI) * 0.35, z], r: [0, 0, Math.PI / 4], cast: false }); }
      part(deco, roundedBox(D.w - 1.2, 0.015, 0.015, 0.005), M('brass'), { p: [0, D.h - 0.32 - 0.1, z], cast: false }); }
    // food: on the first table if there is one, otherwise a buffet table by the back wall
    let tx = null, tz = null, ty = 0.86, tr = 0;
    const tabs = [...dec.items.values()].filter((it) => TABLES.includes(it.rec.t)).sort((a, b) => TABLES.indexOf(a.rec.t) - TABLES.indexOf(b.rec.t));
    if (tabs.length) { const it = tabs[0].rec; tx = it.x; tz = it.z; ty = (FURNITURE[it.t].top || 0.82) + 0.02; tr = it.rot; }
    else for (const [x, z] of [[0, -D.d / 2 + 1.6], [-D.w / 4, -D.d / 2 + 1.6], [D.w / 4, -D.d / 2 + 1.6], [-D.w / 2 + 1.6, 0], [D.w / 2 - 1.6, 0], [0, 0]]) if (this.free(x, z, 1.3)) { tx = x; tz = z; tr = Math.atan2(-x, -z); const bt = createProp('diningTable', {}); bt.position.set(x, 0, z); bt.rotation.y = tr; deco.add(bt); part(bt, roundedBox(2.45, 0.02, 1.1, 0.01), M('ceramic', 'rose'), { p: [0, 0.82, 0], cast: false }); break; }
    if (tx === null) { tx = 0; tz = -D.d / 2 + 1.6; }
    P.foodAt = { x: tx, z: tz }; P.plates = group(deco, { p: [tx, ty, tz], r: [0, tr, 0] }); P.plateList = [];
    for (let i = 0; i < 20; i++) { const m = group(P.plates, { p: [-0.55 + (i % 10) * 0.12, 0, (i < 10 ? -0.12 : 0.14)] }); part(m, cyl(0.07, 0.06, 0.02, 12), M('porcelain', 'white'), { cast: false }); part(m, sphere(0.045, 8, 6), M('ceramic', cols[i % cols.length], 'fd'), { p: [0, 0.05, 0], s: [1.1, 0.7, 1.1], cast: false }); P.plateList.push(m); }
    if (P.type === 'birthday') { const cake = group(P.plates, { p: [0, 0.0, 0] }); part(cake, cyl(0.2, 0.22, 0.14, 18), M('ceramic', 'blush'), { p: [0, 0.08, 0] }); part(cake, cyl(0.14, 0.16, 0.12, 18), M('porcelain', 'white'), { p: [0, 0.21, 0] }); for (let i = 0; i < 3; i++) part(cake, cyl(0.008, 0.008, 0.08, 5), glowM('ember', 'cand'), { p: [(i - 1) * 0.06, 0.31, 0] }); }
    // where guests stand to eat: in front of the table, towards the middle of the room
    const dx = -tx, dz = -tz, dl = Math.hypot(dx, dz) || 1; let st = { x: tx + dx / dl * 1.2, z: tz + dz / dl * 1.2 };
    if (!this.free(st.x, st.z, 0.4)) st = this.spot(tx, tz, 2.2) || st;
    P.eatAt = st; P.dance = this.spot(0, 0.5, 2.5, 1.0) || { x: 0, z: 0.5 };
    this.syncPlates();
  }
  syncPlates() { const P = this.party; if (!P) return; P.plateList.forEach((m, i) => (m.visible = i < Math.min(20, Math.ceil(P.stock)))); }
  seatsFree(P) {
    const out = [];
    for (const it of P.dec.items.values()) { const f = SEATS[it.rec.t]; if (f === undefined) continue; const r = it.rec, wide = r.t === 'sofa' || r.t === 'sectional', cs = Math.cos(r.rot), sn = Math.sin(r.rot);
      for (let s = 0; s < (wide ? 2 : 1); s++) { const key = r.id + ':' + s; if (P.guests.some((G) => G.seat === key)) continue; const lat = wide ? (s ? 0.45 : -0.45) : 0; out.push({ key, x: r.x + cs * lat + sn * f, z: r.z - sn * lat + cs * f, rot: r.rot }); } }
    return out;
  }
  // ------------------------------------------------------------ guest behaviour
  think(P, G) {
    const n = G.needs, others = P.guests.filter((o) => o !== G && o.shown);
    if (n.food < 0.45 && P.stock > 0.5) { G.goal = { kind: 'eat', x: P.eatAt.x + (Math.random() - 0.5) * 0.8, z: P.eatAt.z + (Math.random() - 0.5) * 0.8 }; return; }
    if (P.music && n.fun < 0.85 && Math.random() < 0.7) { const s = this.spot(P.dance.x, P.dance.z, 1.4, 0.5); if (s) { G.goal = { kind: 'dance', ...s }; return; } }
    if (n.soc < 0.72 && others.length) {
      const pool = others.filter((o) => (o.state === 'idle' || o.state === 'walk' || o.state === 'chat') && o.arguing <= 0 && !rival(G.id, o.id)), tgt = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      if (tgt) { G.goal = { kind: 'chat', partner: tgt, x: tgt.pos.x, z: tgt.pos.z }; return; }
    }
    if (Math.random() < 0.4) { const seats = this.seatsFree(P); if (seats.length) { const s = seats[Math.floor(Math.random() * seats.length)]; G.goal = { kind: 'sit', ...s }; G.seat = s.key; return; } }
    const w = this.spot(0, 0, Math.min(P.D.w, P.D.d) / 2, 0.45); if (w) G.goal = { kind: 'wander', x: w.x, z: w.z };
  }
  face(G, x, z, dt) { G.yaw = dampAngle(G.yaw, Math.atan2(x - G.pos.x, z - G.pos.z), 7, dt); }
  walk(P, G, tx, tz, dt, spd = 1.45) {
    const dx = tx - G.pos.x, dz = tz - G.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) { G.speed = 0; return true; }
    G.yaw = dampAngle(G.yaw, Math.atan2(dx, dz), 7, dt); G.speed += (spd - G.speed) * Math.min(1, dt * 4);
    const ox = G.pos.x, oz = G.pos.z; G.pos.x += Math.sin(G.yaw) * G.speed * dt; G.pos.z += Math.cos(G.yaw) * G.speed * dt;
    _w.set(P.o.x + G.pos.x, 0, P.o.z + G.pos.z); this.game.world.col.resolve(_w, 0.3, 0, 1.7, P.loc); G.pos.x = _w.x - P.o.x; G.pos.z = _w.z - P.o.z;
    for (const p of this.game.players) if (p && p.loc === P.loc) { const ex = P.o.x + G.pos.x - p.pos.x, ez = P.o.z + G.pos.z - p.pos.z, ed = Math.hypot(ex, ez); if (ed < 0.7 && ed > 0.01) { G.pos.x += ex / ed * (0.7 - ed); G.pos.z += ez / ed * (0.7 - ed); } }
    G.stuck = Math.hypot(G.pos.x - ox, G.pos.z - oz) < G.speed * dt * 0.3 ? G.stuck + dt : Math.max(0, G.stuck - dt);
    return false;
  }
  updateGuest(P, G, dt) {
    const n = G.needs, mul = P.mul;
    G.delay -= dt; if (G.delay > 0) return; if (!G.shown) { G.shown = true; G.ch.root.visible = true; G.pos.set((Math.random() - 0.5) * 0.8, 0, P.D.d / 2 - 0.5); }
    for (const k of ['soc', 'food', 'fun']) n[k] = clamp(n[k] - G.rate[k] * dt * mul, 0, 1);
    for (const k in G.cd) G.cd[k] = Math.max(0, G.cd[k] - dt);
    if (G.arguing > 0) { G.arguing -= dt; n.soc = Math.max(0, n.soc - 0.05 * dt); } G.calm = Math.max(0, G.calm - dt);
    const mood = clamp((n.soc + n.food + n.fun) / 3 - (G.arguing > 0 ? 0.18 : 0), 0, 1);
    if (P.t > 12) { G.moodSum += mood * dt * (G.honour ? 2 : 1); G.moodT += dt * (G.honour ? 2 : 1); }
    G.mood = mood;
    let moving = false, talking = false;
    if (G.state === 'enter') { if (this.walk(P, G, 0, P.D.d / 2 - 2.6, dt)) { G.state = 'idle'; G.t = 0.5; } else moving = true; }
    else if (G.state === 'idle') { G.speed *= 0.8; G.t -= dt; if (G.t <= 0) { this.think(P, G); if (G.goal) G.state = 'go'; else G.t = 1.5; } }
    else if (G.state === 'go') {
      const gl = G.goal; if (!gl) { G.state = 'idle'; G.t = 0.5; }
      else {
        if (gl.kind === 'chat') { if (!gl.partner.shown || gl.partner.sitting || gl.partner.state === 'eat') { G.goal = null; G.state = 'idle'; G.t = 1; return; } gl.x = gl.partner.pos.x - Math.sin(gl.partner.yaw) * 0.01; gl.z = gl.partner.pos.z; }
        const stopAt = gl.kind === 'chat' ? 1.15 : 0, dd = Math.hypot(gl.x - G.pos.x, gl.z - G.pos.z);
        if (gl.kind === 'chat' ? dd < stopAt : this.walk(P, G, gl.x, gl.z, dt)) {
          G.speed = 0; G.state = gl.kind; G.t = gl.kind === 'chat' ? 6 + Math.random() * 5 : gl.kind === 'eat' ? 1.6 : gl.kind === 'dance' ? 7 + Math.random() * 5 : gl.kind === 'sit' ? 9 + Math.random() * 6 : 2 + Math.random() * 3;
          if (gl.kind === 'sit') { G.sitting = true; G.pos.set(gl.x, 0, gl.z); G.yaw = gl.rot; }
          if (gl.kind === 'chat') { const B = gl.partner; if (B.state !== 'chat') { B.state = 'chat'; B.t = G.t; B.goal = { kind: 'chat', partner: G }; B.speed = 0; if (rival(G.id, B.id) && !B.calm && !G.calm) { G.arguing = B.arguing = 9; } } }
          if (gl.kind === 'dance') G.anim.play('dance', G.t);
        } else if (gl.kind === 'chat') { this.walk(P, G, gl.x, gl.z, dt); moving = true; }
        else moving = true;
        if (G.stuck > 2.5) { G.stuck = 0; G.goal = null; G.state = 'idle'; G.t = 0.3; if (G.seat && !G.sitting) G.seat = null; }
      }
    } else {
      G.t -= dt; G.speed = 0;
      if (G.state === 'eat') { if (G.t < 0.7 && !G.ate) { G.ate = true; if (P.stock >= 1) { P.stock -= 1; n.food = clamp(n.food + 0.7, 0, 1); G.anim.play('interact', 0.8); this.syncPlates(); } } this.face(G, P.foodAt.x, P.foodAt.z, dt); }
      else if (G.state === 'chat') { const B = G.goal && G.goal.partner; if (B) { this.face(G, B.pos.x, B.pos.z, dt); talking = true; if (Math.random() < dt * 0.4 && !G.anim.action) G.anim.play(pick(Math.random, ['gesture', 'nod', 'gesture']), 1.1); if (G.arguing <= 0) { n.soc = clamp(n.soc + 0.055 * dt, 0, 1); if (Math.random() < dt * 0.15) n.fun = clamp(n.fun + 0.06, 0, 1); } if (!B.shown || B.state !== 'chat') G.t = 0; } else G.t = 0; }
      else if (G.state === 'dance') { n.fun = clamp(n.fun + 0.05 * dt, 0, 1); n.soc = clamp(n.soc + 0.01 * dt, 0, 1); if (!P.music) G.t = 0; else if (!G.anim.action) G.anim.play('dance', G.t); }
      else if (G.state === 'sit') { n.fun = clamp(n.fun + 0.012 * dt, 0, 1); n.soc = clamp(n.soc + 0.01 * dt, 0, 1); }
      if (G.t <= 0) { if (G.state === 'dance') G.anim.stopAction('dance'); if (G.sitting) { G.sitting = false; G.pos.x += Math.sin(G.yaw) * 0.7; G.pos.z += Math.cos(G.yaw) * 0.7; G.seat = null; } G.state = 'idle'; G.t = 0.6 + Math.random() * 1.5; G.goal = null; G.ate = false; }
    }
    moving = moving || (G.state === 'enter') || (G.state === 'go' && G.speed > 0.2);
    // bubbles
    const low = Object.entries(n).sort((a, b) => a[1] - b[1])[0];
    if (G.arguing > 0) setBubble(G.bubble, '💢', 'bad'); else if (low[1] < 0.3) setBubble(G.bubble, low[0] === 'soc' ? '💬' : low[0] === 'food' ? '🍽️' : (P.music ? '🎉' : '🎵'), 'bad'); else if (mood > 0.85 && G.state !== 'go') setBubble(G.bubble, '😄', 'good'); else setBubble(G.bubble, null);
    G.anim.update(dt, { state: G.sitting ? 'bench' : 'loco', speed: moving ? G.speed : 0, grounded: true, talking, seatY: 0.44 });
    G.ch.root.position.copy(G.pos); G.ch.root.rotation.y = G.yaw;
  }
  update(dt) {
    const g = this.game, d = this.data, h = g.state.hour;
    // scheduled parties start at 7 pm; a missed one is cancelled with half the catering refunded
    if (d.sched && !this.party) { const S = d.sched; if (g.state.day > S.day || (g.state.day === S.day && h >= S.hour)) { if (g.state.day === S.day) { d.sched = null; this.start(S); } else { d.sched = null; g.state.funds += Math.round(CATERING.buffet.cost / 2); g.toast(null, '📭 Your party never happened – the guests went home. Half the catering refunded.'); } } }
    const P = this.party; if (!P) return;
    const here = g.players.filter((p) => p && p.loc === P.loc);
    if (!here.length) return;
    P.t += dt;
    const rate = g.houses.rate ? g.houses.rate(P.loc) : { score: 4 }; P.mul = clamp(1.35 - (rate.score || 4) * 0.075, 0.6, 1.35) * (g.skills && g.skills.any('socialite') ? 0.85 : 1); P.score = rate.score || 4;
    for (const G of P.guests) this.updateGuest(P, G, dt);
    // rivals standing close start an argument unless they've just been smoothed over
    for (const a of P.guests) for (const b of P.guests) if (a.id < b.id && a.shown && b.shown && rival(a.id, b.id) && !a.sitting && !b.sitting) {
      const k = a.id + b.id, near = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 1.9;
      a.near.set(k, near ? (a.near.get(k) || 0) + dt : 0);
      if ((a.near.get(k) || 0) > 4 && !a.calm && !b.calm && a.arguing <= 0) { a.arguing = b.arguing = 10; g.toast(null, `💢 ${a.P.first} and ${b.P.first} are getting heated…`); g.audio.sfx('tick'); }
    }
    if (P.delivery) { P.delivery.t -= dt; if (P.delivery.t <= 0) { P.stock += P.delivery.n; P.delivery = null; this.syncPlates(); g.toast(null, '🥖 Crumb Bakery delivers more plates.'); g.audio.sfx('pickup'); } }
    P.tick -= dt; if (P.music && P.tick <= 0) { P.tick = 3.9; TUNE.forEach((s, i) => g.audio.tone(330 * 2 ** (s / 12), 0.26, { type: 'triangle', vol: 0.045, delay: i * 0.24 })); }
    if (P.t >= DUR) this.finish();
  }
  // ------------------------------------------------------------ interactions
  guestMenu(p, G) {
    const g = this.game, P = this.party; if (!P || !G) return;
    const n = G.needs, name = G.P.first, F = g.friends;
    const open = (sel = 0) => {
      const opts = [];
      opts.push({ label: '💬 Chat', disabled: G.cd.chat > 0, hint: G.cd.chat > 0 ? 'Give them a moment.' : '', fn: () => { G.cd.chat = 12; const hit = Math.random() < 0.5; n.soc = clamp(n.soc + (hit ? 0.65 : 0.45), 0, 1); p.anim.play('gesture', 1); G.anim.play('gesture', 1.2); G.ch.face.expression = 'happy'; G.exprT = 2; g.toast(p, `${name}: “${pick(Math.random, hit ? ['Oh, I could talk about that all night!', 'Now you\'re speaking my language.'] : ['Lovely to catch up.', 'You throw a good party, you know.'])}”`); open(p.dialog.sel); } });
      opts.push({ label: `🍽️ Bring ${name} a plate`, disabled: P.stock < 1 || G.cd.plate > 0, hint: P.stock < 1 ? 'Out of plates!' : '', fn: () => { P.stock -= 1; G.cd.plate = 10; n.food = clamp(n.food + 0.8, 0, 1); p.anim.play('interact', 0.6); g.audio.sfx('pickup', p.pos); this.syncPlates(); g.toast(p, `${name} tucks in. ${P.stock >= 1 ? '' : '(That\'s the last plate!)'}`); open(p.dialog.sel); } });
      opts.push({ label: '😄 Tell a joke', disabled: G.cd.joke > 0, fn: () => { G.cd.joke = 18; const ok = Math.random() < 0.7; n.fun = clamp(n.fun + (ok ? 0.4 : 0.1), 0, 1); p.anim.play('gesture', 1); G.ch.face.expression = ok ? 'laugh' : 'neutral'; G.exprT = 2; g.toast(p, ok ? `${name} laughs until they have to sit down.` : `${name} gives a polite groan.`); open(p.dialog.sel); } });
      opts.push({ label: '💃 Dance together', disabled: !P.music || G.cd.dance > 0, hint: P.music ? '' : 'Put some music on first (party controls).', fn: () => { G.cd.dance = 20; n.fun = clamp(n.fun + 0.5, 0, 1); n.soc = clamp(n.soc + 0.2, 0, 1); p.anim.play('dance', 4); G.anim.play('dance', 4); g.audio.sfx('cheer', p.pos); g.toast(p, `You and ${name} cut a rug.`); g.dialogue.close(p); } });
      const others = P.guests.filter((o) => o !== G && o.shown);
      if (others.length) opts.push({ label: '🤝 Introduce to someone…', fn: () => intro() });
      if (G.arguing > 0) opts.push({ label: '🕊️ Smooth things over', fn: () => { const rv = P.guests.filter((o) => o.arguing > 0); for (const o of rv) { o.arguing = 0; o.calm = 40; o.needs.soc = clamp(o.needs.soc + 0.25, 0, 1); o.state = 'idle'; o.t = 1; o.goal = null; } p.anim.play('gesture', 1.2); g.audio.sfx('chime'); g.toast(p, 'You pour oil on troubled water. Peace – for now.'); g.dialogue.close(p); } });
      opts.push({ label: 'Back to the party', fn: () => g.dialogue.close(p) });
      p.dialog = { kind: 'shop', title: G.P.name, sub: `${levelName(F.f(G.id, p.slot))}${G.honour ? ' · guest of honour' : ''} · ${mood(G)}`, sel, options: opts, text: `${bar('💬', n.soc)}    ${bar('🍽️', n.food)}    ${bar('🎉', n.fun)}${G.arguing > 0 ? '    💢 In the middle of an argument.' : ''}` };
    };
    const intro = () => {
      const o = P.guests.filter((x) => x !== G && x.shown).map((x) => ({ label: `${x.P.first}${rival(G.id, x.id) ? ' (they don\'t get along)' : ''}`, fn: () => {
        const bad = rival(G.id, x.id); p.anim.play('gesture', 1.2);
        if (bad) { G.needs.soc = clamp(G.needs.soc - 0.15, 0, 1); x.needs.soc = clamp(x.needs.soc - 0.15, 0, 1); G.arguing = x.arguing = 6; g.toast(p, `Oof. ${name} and ${x.P.first} glare at each other.`); }
        else { G.needs.soc = clamp(G.needs.soc + 0.4, 0, 1); x.needs.soc = clamp(x.needs.soc + 0.4, 0, 1); G.state = 'chat'; x.state = 'chat'; G.goal = { kind: 'chat', partner: x }; x.goal = { kind: 'chat', partner: G }; G.t = x.t = 8; G.speed = x.speed = 0; g.toast(p, `${name} and ${x.P.first} hit it off.`); }
        g.dialogue.close(p);
      } }));
      o.push({ label: '‹ Back', fn: () => open() });
      p.dialog = { kind: 'shop', title: G.P.name, sub: 'Introduce to…', sel: 0, options: o, text: `Who should ${name} meet?` };
    };
    open();
  }
  hostMenu(p, sel = 0) {
    const g = this.game, P = this.party, T = P.T; if (!P) return;
    const all = P.guests.filter((x) => x.shown), bump = (k, v) => all.forEach((x) => (x.needs[k] = clamp(x.needs[k] + v, 0, 1))), F = P.flags, o = P.o;
    const opts = [
      { label: P.music ? '🔇 Turn the music off' : '🎶 Put the music on', hint: 'Guests who want a dance will take the floor.', fn: () => { P.music = !P.music; g.audio.sfx('click'); P.tick = 0; this.hostMenu(p, 0); } },
      { label: `🥂 ${T.toast}${F.toast ? ' ✓' : ''}`, disabled: !!F.toast, hint: 'Everyone gets a lift. Once per party.', fn: () => { F.toast = true; bump('fun', 0.3); bump('soc', 0.25); const hon = all.find((x) => x.honour); if (hon) { hon.needs.fun = 1; hon.needs.soc = 1; } p.anim.play('celebrate', 1.4); g.audio.sfx('cheer', p.pos); g.toys && g.toys.confetti && g.toys.confetti(o.x, 3, o.z); g.dialogue.close(p); g.toast(null, `🥂 ${p.name}: “${T.toast}!”`); } },
      { label: `🍰 Bring out dessert${F.dessert ? ' ✓' : ''}`, disabled: !!F.dessert, hint: 'Everyone gets something sweet. Once per party.', fn: () => { F.dessert = true; bump('food', 0.45); bump('fun', 0.1); p.anim.play('interact', 1); g.audio.sfx('pickup'); g.dialogue.close(p); g.toast(null, '🍰 Dessert! A little cheer goes round the room.'); } },
      { label: `🎆 Sparklers${F.sparks ? ' ✓' : ''}`, disabled: !!F.sparks, hint: 'Big fun. Once per party.', fn: () => { F.sparks = true; bump('fun', 0.4); g.audio.sfx('discover'); g.toys && g.toys.confetti && g.toys.confetti(o.x, 2.5, o.z); g.dialogue.close(p); g.toast(null, '🎆 Sparklers! Everyone gasps.'); } },
      { label: `🥖 Order 8 more plates · ${fmtMoney(45)}${P.delivery ? ' (on the way)' : ''}`, disabled: !!P.delivery || g.state.funds < 45, hint: 'Crumb Bakery delivers in about fifteen seconds.', fn: () => { g.state.funds -= 45; P.delivery = { t: 15, n: 8 }; g.audio.sfx('coin'); g.dialogue.close(p); g.toast(null, '🥖 More plates are on their way.'); } },
      { label: '📢 End the party early', fn: () => { g.dialogue.close(p); this.finish(); } },
      { label: 'Back to the party', fn: () => g.dialogue.close(p) },
    ];
    p.dialog = { kind: 'shop', title: `${T.icon} ${T.name}`, sub: `${Math.max(0, Math.ceil(DUR - P.t))} s left · ${Math.floor(P.stock)} plates`, sel, options: opts, text: 'You\'re the host. Keep an eye on the little bubbles over your guests\' heads.' };
  }
  finish() {
    const g = this.game, P = this.party, F = g.friends; if (!P) return; this.party = null;
    const here = g.players.filter((p) => p && p.loc === P.loc), hosts = here.length ? here : [g.players[P.by]].filter(Boolean);
    const rows = []; let tot = 0, w = 0;
    for (const G of P.guests) { const m = G.moodT > 0 ? G.moodSum / G.moodT : 0.5, wt = G.honour ? 2 : 1; tot += m * wt; w += wt; G.avg = m; }
    const score = w ? tot / w : 0, stars = score >= 0.78 ? 3 : score >= 0.62 ? 2 : score >= 0.45 ? 1 : 0;
    const gifts = [];
    for (const G of P.guests) {
      const amt = (0.4 + 1.4 * G.avg) * (G.honour ? 1.6 : 1) * (stars === 3 ? 1.25 : 1);
      for (const p of hosts) F.gain(G.id, p.slot, amt);
      const face = G.avg > 0.75 ? '😄' : G.avg > 0.6 ? '🙂' : G.avg > 0.45 ? '😐' : '😟'; rows.push(`${face} ${G.P.first}`);
      if (!G.P.visitor) { g.npcs.remember(G.id, `${hosts[0] ? hosts[0].name : 'The newcomers'} threw a ${P.T.name.toLowerCase()} I went to – ${stars >= 2 ? 'it was wonderful' : 'it was fine'}`); }
      G.ch.root.parent && G.ch.root.parent.remove(G.ch.root);
      if (!G.P.visitor) { const n = g.npcs.byId[G.id]; n.away = false; g.npcs.resume(n, null); }
      if (stars >= 2 && Math.random() < (stars === 3 ? 0.7 : 0.4) && hosts[0]) {
        const likes = (G.P.likes || []).filter((k) => ITEMS[k]);
        if (likes.length) { const k = pick(Math.random, likes); hosts[0].give(k, 1); gifts.push(`${G.P.first}: ${ITEMS[k].name}`); } else { const m = 20 + Math.floor(Math.random() * 25); g.state.funds += m; gifts.push(`${G.P.first}: ${fmtMoney(m)}`); }
      }
    }
    if (P.deco) P.deco.parent && P.deco.parent.remove(P.deco);
    let furn = [];
    if (P.type === 'house' && stars >= 2) { const pool = Object.keys(FURNITURE).filter((k) => !FURNITURE[k].borneo && FURNITURE[k].cost <= 220 && !FURNITURE[k].mount); for (let i = 0; i < Math.min(3, Math.ceil(P.guests.length / 2)); i++) { const k = pick(Math.random, pool); P.dec.data.stored[k] = (P.dec.data.stored[k] || 0) + 1; furn.push(FURNITURE[k].name.toLowerCase()); } }
    const d = this.data; d.done++; d.best = Math.max(d.best, stars); if (stars === 3) d.stars3++;
    g.npcs.rememberAll(`${hosts[0] ? hosts[0].name : 'The newcomers'} threw a ${P.T.name.toLowerCase()} at ${g.houses.name(P.loc)}`, (n) => !P.ids.includes(n.id));
    g.audio.sfx(stars >= 2 ? 'discover' : 'chime');
    const text = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}   ${rows.join('   ')}   —   ${['A quiet one. Guests were polite.', 'A decent evening.', 'A lovely night – people stayed late.', 'The talk of the town!'][stars]}${gifts.length ? `  Gifts: ${gifts.join(' · ')}.` : ''}${furn.length ? `  Housewarming presents are in storage: ${furn.join(', ')}.` : ''}  Everyone who came is a little closer to you.`;
    for (const p of g.players) if (p && p.loc === P.loc) p.dialog = { kind: 'shop', title: `${P.T.icon} ${P.T.name}`, sub: 'The guests head home', sel: 0, text, options: [{ label: 'What a night', fn: () => g.dialogue.close(p) }] };
    g.toast(null, `${P.T.icon} ${P.T.name} over: ${'★'.repeat(stars) || 'a quiet one'}. ${nWord(P.guests.length, 'guest')}.`, 'big');
    g.log && g.log(`${P.T.name} at ${g.houses.name(P.loc)}: ${stars} stars.`);
    if (g.cozy) g.cozy.tick('party');
    if (g.bonds) for (const a of P.guests) for (const b of P.guests) if (a.id < b.id && !g.friends.isVisitor(a.id) && !g.friends.isVisitor(b.id)) g.bonds.nudge(a.id, b.id, 1 + stars * 1.5, 'a party');
    g.bus.emit('partyDone', { name: P.T.name, stars, loc: P.loc, ids: P.guests.map((x) => x.id) });
  }
  // ------------------------------------------------------------ HUD
  hud(p) {
    const P = this.party; if (!P || p.loc !== P.loc) return '';
    const left = Math.max(0, Math.ceil(DUR - P.t)), chips = P.guests.filter((G) => G.shown).map((G) => `<span class="dn-tk">${G.arguing > 0 ? '💢' : G.mood > 0.75 ? '😄' : G.mood > 0.55 ? '🙂' : G.mood > 0.4 ? '😐' : '😟'} ${G.P.first}</span>`).join('');
    return `<div class="dn-top"><b>${P.T.icon} ${P.T.name}</b><span>⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span><span>🍽️ ${Math.floor(P.stock)}</span><span>${P.music ? '🎶' : '🔇'}</span></div><div class="dn-row">${chips || '<span class="dn-tk dim">Guests are arriving…</span>'}</div>`;
  }
}
const bar = (e, v) => `${e} ${'▮'.repeat(Math.round(v * 6))}${'▯'.repeat(6 - Math.round(v * 6))}`;
const mood = (G) => (G.mood > 0.75 ? 'having a wonderful time' : G.mood > 0.55 ? 'enjoying themselves' : G.mood > 0.4 ? 'so-so' : 'not having a good time');
