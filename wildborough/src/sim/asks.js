// Resident requests: the everyday reasons to go somewhere. Each morning a few residents (more as your standing
// grows) ask for something that sends you into another part of the game – a fish for supper, mushrooms for a
// stew, a home-cooked meal, a crafted thing for their flat, your pet to come and say hello. A 🧺 floats over anyone
// who's asking; the Today tab lists every request with a pin. Bring what they need, talk to them, and they pay you,
// like you more, tell the town about it (standing), and you learn something (skill XP). Requests last three days.
import { ITEMS } from '../data/items.js';
import { FISH } from '../data/fish.js';
import { RECIPES } from '../data/recipes.js';
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { DIY } from './crafting.js';
import { seasonOf } from './seasons.js';
import { makeBubble, setBubble } from './bubbles.js';
import { fmtMoney } from '../core/util.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = (id) => (NPC_BY_ID[id] ? NPC_BY_ID[id].name.split(' ')[0].replace(/"/g, '') : id);
const FORAGE = ['mushroom', 'herb', 'wildflower', 'seashell', 'berries', 'glowcap', 'seaglass', 'feather', 'blossom', 'pearl', 'chestnut', 'frostberry', 'clover'];
const MATS = ['wood', 'stone', 'reeds', 'clay'];
const PRODUCE = ['strawbell', 'sunmelon', 'squash', 'frostkale', 'honey', 'egg', 'milk'];
const WHY = {
  fish: ['for supper', 'my cat has been dropping hints', 'to settle a bet with Rosalind', 'for a fish pie'],
  forage: ['for a stew', 'for my window box', 'to cheer up the shop', 'for a recipe my gran left me', 'to press in a book'],
  meal: ['I\'ve had a long week', 'I can\'t cook to save my life', 'my sister\'s visiting', 'I\'ve been dreaming about it'],
  produce: ['for a cake', 'for the café', 'I\'m making jam', 'for a picnic'],
  mats: ['to fix my fence', 'for a little project', 'the porch needs mending', 'for a birdhouse'],
  craft: ['for my flat', 'as a present', 'the old one fell apart', 'I\'ve wanted one for ages'],
  like: ['it\'s my favourite', 'I\'ve run out', 'for a special occasion'],
};
const KIND_SKILL = { fish: 'angler', forage: 'forager', meal: 'host', produce: 'forager', mats: 'maker', craft: 'maker', like: 'host', pet: 'keeper' };
const INTEREST_KINDS = {
  food: ['meal', 'produce', 'forage'], baking: ['produce', 'forage', 'meal'], festival: ['meal', 'produce'], gossip: ['meal', 'like'],
  sea: ['fish', 'forage'], tidewalkers: ['fish', 'forage'], plants: ['forage', 'produce'], mossbacks: ['forage', 'pet'], wildlife: ['forage', 'pet'], habitat: ['mats', 'pet'],
  vehicles: ['mats', 'craft'], machines: ['mats', 'craft'], racing: ['meal', 'mats'], delivery: ['meal', 'fish'], stories: ['forage', 'like'], stars: ['forage', 'meal'],
  town: ['like', 'craft', 'meal'], business: ['like', 'produce'], trade: ['forage', 'mats'], network: ['forage', 'like'], history: ['forage', 'craft'], research: ['forage', 'fish'], maps: ['mats', 'forage'], mountains: ['forage', 'mats'],
};

export class Asks {
  constructor(game) {
    this.game = game; this.marks = {}; this.t = 0;
    game.bus.on('newDay', () => this.morning());
  }
  get data() { const st = this.game.state; return st.asks || (st.asks = { list: [], seq: 1, done: 0, day: -1 }); }
  open() { return this.data.list; }
  of(id) { return this.data.list.find((a) => a.npc === id); }
  load() { if (this.data.day !== this.game.state.day) this.morning(); }
  // ------------------------------------------------------------ making requests
  inSeason(k) { const it = ITEMS[k]; return it && (it.season === undefined || it.season === seasonOf(this.game.state.day)); }
  fishOk(k) { const f = FISH[k]; return f && ITEMS[k] && (f.season === undefined || f.season === seasonOf(this.game.state.day)) && f.zone !== 'island'; }
  item(kind, npcId) {
    const g = this.game, d = NPC_BY_ID[npcId];
    if (kind === 'fish') { const k = pick(Object.keys(FISH).filter((x) => this.fishOk(x) && (FISH[x].weight || 0) >= 3.5)); return k && [k, 1]; }
    if (kind === 'forage') { const k = pick(FORAGE.filter((x) => this.inSeason(x))); return k && [k, ITEMS[k].value <= 8 ? 3 : 2]; }
    if (kind === 'mats') { const k = pick(MATS.filter((x) => ITEMS[x])); return k && [k, 4]; }
    if (kind === 'produce') { const ok = PRODUCE.filter((x) => this.inSeason(x) && (x === 'honey' || x === 'egg' || x === 'milk' ? g.cottage : g.garden && g.garden.built())); const k = pick(ok); return k && [k, 2]; }
    if (kind === 'meal') { const known = g.kitchen ? Object.keys(g.kitchen.known()) : []; const pool = Object.keys(RECIPES).filter((x) => ITEMS[x] && Object.keys(RECIPES[x].needs).every((m) => ITEMS[m])); const k = pick(known.length && Math.random() < 0.7 ? known.filter((x) => pool.includes(x)) : pool.filter((x) => Object.keys(RECIPES[x].needs).length <= 2)) || pick(pool); return k && [k, 1]; }
    if (kind === 'craft') { const pool = Object.keys(DIY).filter((x) => DIY[x].item && ITEMS[DIY[x].item] && !DIY[x].at); const k = pick(pool); return k && [DIY[k].item, DIY[k].n || 1]; }
    if (kind === 'like') { const k = pick((d.likes || []).filter((x) => ITEMS[x] && !ITEMS[x].key && (this.inSeason(x)))); return k && [k, 1]; }
    return null;
  }
  make(npcId) {
    const g = this.game, d = NPC_BY_ID[npcId], day = g.state.day;
    const pool = [...new Set((d.interests || []).flatMap((i) => INTEREST_KINDS[i] || []))];
    const pets = g.pets && g.pets.list.length;
    let kinds = pool.length ? pool : ['forage', 'fish', 'meal'];
    if (pets && Math.random() < 0.2) kinds = ['pet'];
    for (let tries = 0; tries < 6; tries++) {
      const kind = pick(kinds);
      if (kind === 'pet') { if (!pets) { kinds = ['forage', 'meal']; continue; } return { id: this.data.seq++, npc: npcId, kind, day, until: day + 3, pay: 35, text: `I'd love to meet your ${pick(['dog', 'pet', 'little friend'])} – bring them round to say hello?` }; }
      const it = this.item(kind, npcId); if (!it) continue;
      const [k, n] = it, v = ITEMS[k].value || 10;
      const pay = Math.round((v * n * 1.6 + 25) / 5) * 5;
      return { id: this.data.seq++, npc: npcId, kind, item: k, n, day, until: day + 3, pay, text: `Could you bring me ${n > 1 ? `${n} ${ITEMS[k].name}` : `a ${ITEMS[k].name}`}? ${pick(WHY[kind] || WHY.like).replace(/^./, (c) => c.toUpperCase())}.` };
    }
    return null;
  }
  morning() {
    const g = this.game, D = this.data, day = g.state.day; if (D.day === day) return; D.day = day;
    // old requests lapse
    for (const a of D.list.filter((x) => day > x.until)) { if (g.npcs) g.npcs.remember(a.npc, 'nobody had time to help me with my little errand – never mind'); }
    D.list = D.list.filter((x) => day <= x.until);
    const want = g.standing ? g.standing.asksPerDay() : 1, room = Math.max(0, Math.min(want, 4 - D.list.length));
    const free = NPCS.filter((d) => !this.of(d.id) && g.npcs.byId[d.id] && !g.npcs.rec(d.id).employer).sort(() => Math.random() - 0.5);
    let made = 0;
    for (const d of free) { if (made >= room) break; const a = this.make(d.id); if (a) { D.list.push(a); made++; } }
    if (made && g.started) g.toast(null, `🧺 ${made === 1 ? 'A resident is' : `${made} residents are`} asking for a hand today – see the Today tab.`);
  }
  // ------------------------------------------------------------ handing over
  have(p, a) {
    const g = this.game;
    if (a.kind === 'pet') { const n = g.npcs.byId[a.npc]; return !!(g.pets && n && g.pets.list.some((q) => q.loc === n.loc && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 6)); }
    return (g.kitchen ? g.kitchen.have(p, a.item) : p.rec.inv[a.item] || 0) >= a.n;
  }
  need(a) { return a.kind === 'pet' ? 'Bring your pet within a few steps of them' : `${a.n}× ${ITEMS[a.item].name}`; }
  /** Dialogue option for this resident, or null. */
  option(p, n, done) {
    const a = this.of(n.id); if (!a) return null;
    const ok = this.have(p, a);
    return { label: `🧺 ${ok ? 'Here you go' : 'Your request'}: ${this.need(a)}`, fn: () => { if (!ok) { p.dialog.text = `${a.text} (${this.need(a)} · ${fmtMoney(a.pay)} · ${a.until - this.game.state.day > 0 ? `${a.until - this.game.state.day + 1} days left` : 'today\'s the last day'})`; return; } this.complete(p, a); done && done(); } };
  }
  complete(p, a) {
    const g = this.game, D = this.data, n = g.npcs.byId[a.npc];
    if (a.kind !== 'pet') { if (g.pantry) g.pantry.take(p, a.item, a.n); else p.give(a.item, -a.n); }
    D.list = D.list.filter((x) => x !== a); D.done++;
    g.addFunds(a.pay, `Request for ${first(a.npc)}`);
    for (const q of g.players) if (q) g.npcs.befriend(a.npc, q.slot, q === p ? 0.8 : 0.3);
    if (g.skills) { g.skills.gain(p, KIND_SKILL[a.kind] || 'host', 4); g.skills.gain(p, 'host', 2); }
    if (n) { n.ch.face.expression = 'happy'; n.exprT = 2.2; n.anim.play('celebrate', 1.2); }
    if (a.kind === 'pet' && g.pets) { const q = g.pets.list.find((x) => Math.hypot(x.pos.x - n.pos.x, x.pos.z - n.pos.z) < 6); if (q) { q.state = q.rec.look.kind === 'cat' ? 'nuzzle' : 'jumpup'; q.stateT = 1.6; g.pets.addBond(q, p.slot, 0.3); } }
    p.dialog && (p.dialog.text = pick(['You\'re a star. Honestly.', 'Oh, perfect! Thank you!', 'I knew I could count on you.', 'That\'s made my day.']));
    g.audio.sfx('coin');
    g.bus.emit('askDone', { p, a, npc: a.npc });
    p.rec.journal.unshift({ day: g.state.day, text: `Helped ${first(a.npc)}${a.kind === 'pet' ? ' meet our pet' : ` with ${a.n > 1 ? a.n + ' ' : ''}${ITEMS[a.item].name}`}.` });
  }
  // ------------------------------------------------------------ the 🧺 over their heads
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.25;
    const g = this.game, live = new Set(this.data.list.map((a) => a.npc));
    for (const id of Object.keys(this.marks)) if (!live.has(id)) setBubble(this.marks[id], null);
    for (const a of this.data.list) {
      const n = g.npcs.byId[a.npc]; if (!n || !n.ch) continue;
      let m = this.marks[a.npc]; if (!m || m.parent !== n.ch.root) { m = this.marks[a.npc] = makeBubble(0.55); m.position.set(0, 2.85, 0); n.ch.root.add(m); }
      const near = g.players.some((p) => p && p.loc === n.loc && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 30);
      const ready = g.players.some((p) => p && this.have(p, a));
      setBubble(m, n.visible && !n.away && near && !(n.say && n.say.visible) ? '🧺' : null, ready ? 'good' : '');
    }
  }
  rows(p) {
    const g = this.game, L = this.data.list; if (!L.length) return [];
    return L.map((a, i) => { const n = g.npcs.byId[a.npc], ok = this.have(p, a), left = a.until - g.state.day;
      return { head: i === 0 ? `Requests · ${L.length} open${this.data.done ? ` · ${this.data.done} helped` : ''}` : undefined, label: `🧺 ${first(a.npc)}: ${this.need(a)}${ok ? ' ✓ ready' : ''}`, sub: `${a.text} ${fmtMoney(a.pay)} · ${left > 0 ? `${left + 1} days left` : 'last day'}. Choose to pin where they are.`,
        fn: n ? () => { p.rec.pin = { x: n.pos.x, z: n.pos.z, name: first(a.npc) }; g.toast(p, `📍 ${first(a.npc)} pinned on your compass.`); } : null };
    });
  }
}
