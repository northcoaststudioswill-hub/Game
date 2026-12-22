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
import { SPECIES } from '../data/species.js';
import { PLACES } from '../world/layout.js';
import { createPet, petLook } from '../gen/pet.js';
import { RESIDENT_PETS } from './npcpets.js';
import { festivalOn } from './festivals.js';
import { PROJECTS } from './projects.js';
import * as THREE from 'three';
import { fmtMoney } from '../core/util.js';
import { firstName } from '../core/names.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = firstName;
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
const THINGS = ['a jar of jam', 'a borrowed book', 'a letter', 'a spare key', 'a recipe card', 'a thank-you note', 'a pot of soup', 'a knitted scarf'];
const MEET = [['plaza', 'the fountain', [6, 15]], ['pier', 'the end of the pier', [30, 112]], ['lighthouse', 'the lighthouse', [80, 132]], ['beach', 'the beach', [-10, 113]], ['park', 'the park', [-20, 52]], ['commons', 'the commons', [47, 74]]];
const MEET_TALK = {
  plaza: ['I come here to watch everyone go by.', 'Did you know the fountain was here before the town? Ilse says so, anyway.'],
  pier: ['I like the sound the boats make.', 'My dad used to fish off this pier every Sunday.'],
  lighthouse: ['You can see the whole coast from here.', 'I always wanted to go up to the top. Never been brave enough.'],
  beach: ['Shoes off. That\'s the rule.', 'I find the best shells right after a storm.'],
  park: ['Thanks for coming. I needed a walk.', 'The swings are wasted on children, honestly.'],
  commons: ['It\'s quiet out here. I like quiet.', 'I come here to think.'],
};
const PHOTO_SP = ['mossback', 'driftwing', 'burrowling', 'glasshorn', 'tidewalker'];
const FEST_ITEMS = { blossom: ['blossom', 'wildflower', 'honey', 'strawbell'], derby: ['bait', 'seashell', 'pastry'], supper: ['squash', 'sunmelon', 'honey', 'chestnut', 'egg'], frost: ['frostberry', 'glowcap', 'frostkale', 'tea'] };
const BOTH = [['shift my wardrobe upstairs', 'It needs two people and I\'m not one of them.'], ['get the piano through the door', 'Don\'t ask why I own a piano.'], ['hold the ladder while I fix the gutter', 'One to hold, one to pass me things.'], ['carry the new sofa in', 'The delivery cart left it on the lawn.']];
const KIND_SKILL = { fetch: 'host', fest: 'host', project: 'maker', both: 'host', split: 'host', deliver: 'host', meet: 'host', lost: 'keeper', photo: 'explorer', fish: 'angler', forage: 'forager', meal: 'host', produce: 'forager', mats: 'maker', craft: 'maker', like: 'host', pet: 'keeper' };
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
    game.bus.on('photo', ({ p, sids }) => { for (const a of this.data.list) if (a.kind === 'photo' && !a.snapped && sids && sids.includes(a.sid)) { a.snapped = true; game.toast(p, `📷 That's the ${SPECIES[a.sid].name} photo ${first(a.npc)} wanted!`); } });
    this.lost = {}; // ask id → { view, pos, yaw, follow, t }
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
    const ctx = this.context(npcId); if (ctx) return ctx;
    const roll = Math.random();
    if (roll < 0.16) { const a = this.deliver(npcId); if (a) return a; }
    else if (roll < 0.28) { const a = this.meet(npcId); if (a) return a; }
    else if (roll < 0.36 && RESIDENT_PETS[npcId] && !this.data.list.some((x) => x.kind === 'lost')) { const a = this.lostPet(npcId); if (a) return a; }
    else if (roll < 0.48) { const sid = pick(PHOTO_SP); return { id: this.data.seq++, npc: npcId, kind: 'photo', sid, day, until: day + 3, pay: 45, text: `I'd give anything for a picture of a ${SPECIES[sid].name}. Could you take one for me? (Photo mode: the emotes button.)` }; }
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
  /** Requests that come from what's going on: rain, a festival coming up, a town project, two of you in town. */
  context(npcId) {
    const g = this.game, day = g.state.day, n = g.npcs.byId[npcId], L = this.data.list, base = { id: 0, npc: npcId, day };
    const two = g.players.filter(Boolean).length > 1;
    if (two && Math.random() < 0.2 && !L.some((x) => x.kind === 'both' || x.kind === 'split')) {
      if (Math.random() < 0.5) { const [what, why] = pick(BOTH); return { ...base, id: this.data.seq++, kind: 'both', what, until: day + 2, pay: 90, text: `Could you both come round and help me ${what}? ${why}` }; }
      const others = NPCS.filter((o) => o.id !== npcId && g.npcs.byId[o.id]).sort(() => Math.random() - 0.5).slice(0, 2);
      if (others.length === 2) { const parts = others.map((o) => ({ to: o.id, thing: pick(THINGS), done: false })); return { ...base, id: this.data.seq++, kind: 'split', parts, carrying: false, until: day + 2, pay: 80,
        text: `I've two things to go out today – ${parts[0].thing} for ${first(parts[0].to)} and ${parts[1].thing} for ${first(parts[1].to)}, on opposite sides of town. One each?` }; }
    }
    if (g.weather && g.weather.raining() && n && n.loc === 'world' && n.visible && g.world.buildings[n.def.home] && Math.random() < 0.5 && !L.some((x) => x.kind === 'fetch'))
      return { ...base, id: this.data.seq++, kind: 'fetch', at: n.def.home, thing: 'umbrella', carrying: false, until: day, pay: 25, text: `It's pouring and I left my umbrella at home! It's just inside my front door – would you fetch it?` };
    for (let k = 1; k <= 3; k++) { const f = festivalOn(day + k); if (!f || Math.random() > 0.4) continue;
      const k2 = pick((FEST_ITEMS[f.id] || []).filter((x) => ITEMS[x] && this.inSeason(x))); if (!k2) break; const nn = ITEMS[k2].value <= 10 ? 3 : 1, v = ITEMS[k2].value || 10;
      return { ...base, id: this.data.seq++, kind: 'fest', fest: f.name, item: k2, n: nn, until: day + k, pay: Math.round((v * nn * 1.8 + 30) / 5) * 5, text: `The ${f.name} is ${k === 1 ? 'tomorrow' : `in ${k} days`} and I've promised to bring ${nn > 1 ? `${nn} ${ITEMS[k2].name}` : `a ${ITEMS[k2].name}`}. Could you find ${nn > 1 ? 'some' : 'one'} for me?` }; }
    if (g.projects && Math.random() < 0.14) {
      const P = g.projects, open = Object.keys(PROJECTS).filter((id) => P.open(id) && P.data.done[id] === undefined && Object.entries(PROJECTS[id].needs).some(([k, c]) => (P.data.prog[id][k] || 0) < c && ITEMS[k]));
      if (open.length) { const id = pick(open), left = Object.entries(PROJECTS[id].needs).filter(([k, c]) => (P.data.prog[id][k] || 0) < c && ITEMS[k]), [k, c] = pick(left), nn = Math.min(4, c - (P.data.prog[id][k] || 0)), v = ITEMS[k].value || 8;
        return { ...base, id: this.data.seq++, kind: 'project', proj: id, item: k, n: nn, until: day + 3, pay: Math.round((v * nn * 1.2 + 20) / 5) * 5, text: `I said I'd chip in to the ${PROJECTS[id].name} – ${nn} ${ITEMS[k].name}. Would you find them for me? I'll put my name and yours on the board.` }; }
    }
    return null;
  }
  deliver(npcId) {
    const g = this.game, d = NPC_BY_ID[npcId], rel = Object.entries(d.relations || {}).filter(([o]) => NPC_BY_ID[o] && o !== npcId);
    const others = NPCS.filter((o) => o.id !== npcId && g.npcs.byId[o.id]);
    const [to, how] = rel.length && Math.random() < 0.7 ? pick(rel) : [pick(others).id, ''];
    const rival = g.bonds ? g.bonds.rivals(npcId, to) : String(how).includes('rival'), thing = rival ? 'an apology' : pick(THINGS);
    return { id: this.data.seq++, npc: npcId, kind: 'deliver', to, thing, carrying: false, day: g.state.day, until: g.state.day + 3, pay: rival ? 50 : 30,
      text: rival ? `Could you take ${first(to)} an apology from me? I can't face them myself.` : `Could you take ${thing} over to ${first(to)} for me?` };
  }
  meet(npcId) {
    const g = this.game, h = g.state.hour, [key, name, at] = pick(MEET);
    let hour = Math.max(Math.ceil(h) + 2, 10), mday = g.state.day; if (hour > 18) { hour = 10 + Math.floor(Math.random() * 6); mday++; }
    return { id: this.data.seq++, npc: npcId, kind: 'meet', key, place: name, x: at[0], z: at[1], hour, mday, day: g.state.day, until: mday, pay: 40,
      text: `Meet me at ${name} ${mday === g.state.day ? 'today' : 'tomorrow'} at ${hour > 12 ? hour - 12 + ' pm' : hour + (hour === 12 ? ' pm' : ' am')}? I've got something I want to talk about.` };
  }
  lostPet(npcId) {
    const g = this.game, W = g.world, col = W.col, RP = RESIDENT_PETS[npcId]; if (!RP) return null; const [name, kind, breed, seed] = RP;
    const home = g.npcs.byId[npcId] ? g.npcs.byId[npcId].pos : { x: 6, z: 10 };
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * 6.28, r = 45 + Math.random() * 55, x = home.x + Math.sin(a) * r, z = home.z + Math.cos(a) * r;
      if (Math.abs(x) > 220 || Math.abs(z) > 220 || W.height(x, z) < 0.6 || W.terrain.isRoad(x, z) || col.resolve({ x, z }, 0.6, W.height(x, z), 1, 'world')) continue;
      const area = Object.entries(PLACES).sort((A, B) => Math.hypot(A[1][0] - x, A[1][1] - z) - Math.hypot(B[1][0] - x, B[1][1] - z))[0][0];
      return { id: this.data.seq++, npc: npcId, kind: 'lost', pet: kind, breed, petName: name, seed, x, z, area, day: g.state.day, until: g.state.day + 2, pay: 70,
        text: `${name} has wandered off again! Last seen out towards the ${area.replace(/([A-Z])/g, ' $1').toLowerCase()}. Would you have a look?` };
    }
    return null;
  }
  morning() {
    const g = this.game, D = this.data, day = g.state.day; if (D.day === day) return; D.day = day;
    // old requests lapse
    for (const a of D.list.filter((x) => day > x.until)) { if (a.by !== undefined && g.memory) { g.memory.add(a.npc, 'broke', [a.by], { what: cap(g.memory.favour(a)) }); if (g.lives) g.lives.lift(a.npc, -0.04, 'somebody forgot about me'); } else if (g.npcs) g.npcs.remember(a.npc, 'nobody had time to help me with my little errand – never mind', { own: true }); }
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
    if (a.kind === 'deliver' || a.kind === 'fetch') return !!a.carrying;
    if (a.kind === 'split') return false;
    if (a.kind === 'both') { const n = g.npcs.byId[a.npc]; return !!n && g.players.filter((q) => q && q.loc === n.loc && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 7).length >= 2; }
    if (a.kind === 'photo') return !!a.snapped;
    if (a.kind === 'lost') { const L = this.lost[a.id], n = g.npcs.byId[a.npc]; return !!(L && L.follow && n && Math.hypot(L.pos.x - n.pos.x, L.pos.z - n.pos.z) < 6); }
    if (a.kind === 'meet') return false;
    if (a.kind === 'pet') { const n = g.npcs.byId[a.npc]; return !!(g.pets && n && g.pets.list.some((q) => q.loc === n.loc && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 6)); }
    return (g.kitchen ? g.kitchen.have(p, a.item) : p.rec.inv[a.item] || 0) >= a.n;
  }
  need(a) {
    if (a.kind === 'fetch') return a.carrying ? 'Give them their umbrella' : `Fetch their umbrella from ${this.game.world.buildings[a.at] ? this.game.world.buildings[a.at].def.name : 'home'}`;
    if (a.kind === 'split') return a.carrying ? a.parts.map((x) => `${x.done ? '✓ ' : ''}${first(x.to)}`).join(' + ') : `Collect two parcels (one each)`;
    if (a.kind === 'both') return `Both of you, together: ${a.what}`;
    if (a.kind === 'fest') return `${a.n}× ${ITEMS[a.item].name} for the ${a.fest}`;
    if (a.kind === 'project') return `${a.n}× ${ITEMS[a.item].name} for the ${PROJECTS[a.proj].name}`;
    if (a.kind === 'deliver') return a.carrying ? `Take ${a.thing} to ${first(a.to)}` : `Collect ${a.thing} for ${first(a.to)}`;
    if (a.kind === 'meet') return `Meet them at ${a.place}, ${a.hour > 12 ? a.hour - 12 + ' pm' : a.hour + (a.hour === 12 ? ' pm' : ' am')}${a.mday > this.game.state.day ? ' tomorrow' : ''}`;
    if (a.kind === 'lost') return `Find ${a.petName} (near the ${a.area.replace(/([A-Z])/g, ' $1').toLowerCase()})`;
    if (a.kind === 'photo') return `A photo of a ${SPECIES[a.sid].name}`;
    return a.kind === 'pet' ? 'Bring your pet within a few steps of them' : `${a.n}× ${ITEMS[a.item].name}`; }
  /** Dialogue option for this resident, or null. */
  option(p, n, done) {
    const g = this.game, inbound = this.data.list.find((x) => x.kind === 'deliver' && x.carrying && x.to === n.id);
    if (inbound) return { label: `📦 Hand over ${inbound.thing} from ${first(inbound.npc)}`, fn: () => { this.complete(p, inbound, n); done && done(); } };
    const sp = this.data.list.find((x) => x.kind === 'split' && x.carrying && x.parts.some((q) => q.to === n.id && !q.done));
    if (sp) { const part = sp.parts.find((q) => q.to === n.id && !q.done); return { label: `📦 Hand over ${part.thing} from ${first(sp.npc)}`, fn: () => { part.done = true; for (const q of g.players) if (q) g.npcs.befriend(n.id, q.slot, 0.3); g.npcs.remember(n.id, `${p.name} brought me ${part.thing} from ${first(sp.npc)}`, { own: true }); if (g.bonds) g.bonds.nudge(sp.npc, n.id, 5); n.anim.play('celebrate', 1);
      if (sp.parts.every((q) => q.done)) { g.toast(null, `📦 Both parcels delivered for ${first(sp.npc)}!`); this.complete(p, sp); } else { p.dialog.text = 'Oh, how kind! Thank you.'; g.toast(null, `📦 One parcel down – ${first(sp.parts.find((q) => !q.done).to)} still waiting.`); } done && done(); } }; }
    const a = this.of(n.id); if (!a) return null;
    if (a.kind === 'split' && !a.carrying) return { label: '🧺 Two parcels? We\'ll take one each', fn: () => { a.carrying = true; p.dialog.text = 'Wonderful – you\'re lifesavers.'; g.toast(null, `📦 Parcels for ${first(a.parts[0].to)} and ${first(a.parts[1].to)}. Split up and you'll be done in no time.`); done && done(); } };
    if (a.kind === 'split') return { label: `🧺 (Delivering: ${this.need(a)})`, fn: () => { p.dialog.text = 'Any luck?'; } };
    if (a.kind === 'fetch' && !a.carrying) return { label: `🧺 ${this.need(a)}`, fn: () => { p.dialog.text = a.text; } };
    if (a.kind === 'both' && !this.have(p, a)) return { label: `🧺 ${this.need(a)}`, fn: () => { p.dialog.text = `${a.text} (Bring your partner – I need both of you here.)`; } };
    if (a.kind === 'deliver' && !a.carrying) return { label: `🧺 ${a.text.replace(/\?$/, '')} – sure`, fn: () => { a.carrying = true; a.by = p.slot; p.dialog.text = `Thank you! ${first(a.to)} should be ${pick(['in town', 'around somewhere', 'easy to find'])}.`; g.toast(p, `📦 You're carrying ${a.thing} for ${first(a.to)}.`); done && done(); } };
    if (a.kind === 'deliver') return { label: `🧺 (Taking ${a.thing} to ${first(a.to)})`, fn: () => { p.dialog.text = `Did you find ${first(a.to)}? No rush.`; } };
    if (a.kind === 'meet') return { label: `🧺 ${this.need(a)}`, fn: () => { p.dialog.text = a.text; } };
    const ok = this.have(p, a);
    return { label: `🧺 ${ok ? 'Here you go' : 'Your request'}: ${this.need(a)}`, fn: () => { if (!ok) { if (a.by === undefined && a.until > this.game.state.day - 1) { a.by = p.slot; g.toast(p, `🤝 You told ${first(a.npc)} you'd see what you can do.`); } p.dialog.text = `${a.text} (${this.need(a)} · ${fmtMoney(a.pay)} · ${a.until - this.game.state.day > 0 ? `${a.until - this.game.state.day + 1} days left` : 'today\'s the last day'})`; return; } this.complete(p, a); done && done(); } };
  }
  complete(p, a, recv) {
    const g = this.game, D = this.data, n = g.npcs.byId[a.npc];
    if (a.kind === 'deliver' && recv) { for (const q of g.players) if (q) g.npcs.befriend(a.to, q.slot, 0.4); g.npcs.remember(a.to, a.thing === 'an apology' ? `${first(a.npc)} sent me an apology – via ${p.name}, of all people` : `${p.name} brought me ${a.thing} from ${first(a.npc)}`, { own: true, w: a.thing === 'an apology' ? 2 : 1 }); recv.anim.play('celebrate', 1); recv.ch.face.expression = 'happy'; recv.exprT = 2; if (a.thing === 'an apology' && g.npcs.rec(a.to)) g.npcs.remember(a.npc, `${first(a.to)} accepted my apology`, { own: true, w: 2 }); if (g.bonds) g.bonds.nudge(a.npc, a.to, a.thing === 'an apology' ? 30 : 6, a.thing === 'an apology' ? `an apology ${p.name} carried` : null); }
    if (a.kind === 'lost') { const L = this.lost[a.id]; if (L) { L.home = 2.2; } g.npcs.remember(a.npc, `${p.name} found ${a.petName} for me`, { own: true, w: 2 }); }
    if (a.item && ITEMS[a.item]) { if (g.pantry) g.pantry.take(p, a.item, a.n); else p.give(a.item, -a.n); }
    if (a.kind === 'project' && g.projects) { const pr = g.projects.data.prog[a.proj]; pr[a.item] = (pr[a.item] || 0) + a.n; g.projects.gave(p, a.proj, `${a.n} ${ITEMS[a.item].name.toLowerCase()} (from ${first(a.npc)} and you)`); }
    if (a.kind === 'both') { for (const q of g.players) if (q) { q.anim.play('celebrate', 1.2); if (g.skills) g.skills.gain(q, 'host', 3); } g.npcs.remember(a.npc, `the two of them came round together to ${a.what}`, { own: true, w: 2 }); }
    D.list = D.list.filter((x) => x !== a); D.done++;
    g.addFunds(a.pay, `Request for ${first(a.npc)}`);
    for (const q of g.players) if (q) g.npcs.befriend(a.npc, q.slot, q === p ? 0.8 : 0.3);
    if (g.skills) { const sk = KIND_SKILL[a.kind] || 'host'; g.skills.gain(p, sk, 4); if (sk !== 'host') g.skills.gain(p, 'host', 1); }
    if (n) { n.ch.face.expression = 'happy'; n.exprT = 2.2; n.anim.play('celebrate', 1.2); }
    if (a.kind === 'pet' && g.pets) { const q = g.pets.list.find((x) => Math.hypot(x.pos.x - n.pos.x, x.pos.z - n.pos.z) < 6); if (q) { q.state = q.rec.look.kind === 'cat' ? 'nuzzle' : 'jumpup'; q.stateT = 1.6; g.pets.addBond(q, p.slot, 0.3); } }
    p.dialog && (p.dialog.text = pick(['You\'re a star. Honestly.', 'Oh, perfect! Thank you!', 'I knew I could count on you.', 'That\'s made my day.']));
    if (!['lost', 'meet', 'deliver', 'both', 'split'].includes(a.kind)) g.npcs.remember(a.npc, `${p.name} helped me out when I needed ${a.kind === 'fetch' ? 'my umbrella' : a.kind === 'photo' ? 'a photo' : a.item ? (ITEMS[a.item] ? ITEMS[a.item].name.toLowerCase() : 'a hand') : 'a hand'}`, { own: true, w: 2 });
    g.audio.sfx('coin');
    g.bus.emit('askDone', { p, a, npc: a.npc });
    p.rec.journal.unshift({ day: g.state.day, text: `Helped ${first(a.npc)}${a.kind === 'pet' ? ' meet our pet' : a.kind === 'deliver' ? ` – took ${a.thing} to ${first(a.to)}` : a.kind === 'lost' ? ` – found ${a.petName}` : a.kind === 'photo' ? ` – a photo of a ${SPECIES[a.sid].name}` : a.kind === 'meet' ? ` – met up at ${a.place}` : a.kind === 'fetch' ? ' – fetched their umbrella in the rain' : a.kind === 'both' ? ` – we both went round to ${a.what}` : a.kind === 'split' ? ' – we split up and delivered two parcels' : !a.item ? '' : ` with ${a.n > 1 ? a.n + ' ' : ''}${ITEMS[a.item].name}`}.` });
  }
  // ------------------------------------------------------------ the 🧺 over their heads
  update(dt) {
    this.pets(dt); this.meets(dt); this.doors();
    this.t -= dt; if (this.t > 0) return; this.t = 0.25;
    const g = this.game, want = {};
    for (const a of this.data.list) {
      const ready = g.players.some((p) => p && this.have(p, a));
      if (a.kind === 'deliver' && a.carrying) want[a.to] = want[a.to] || ['📦', 'good'];
      else if (a.kind === 'split' && a.carrying) { for (const q of a.parts) if (!q.done) want[q.to] = want[q.to] || ['📦', 'good']; }
      else if (a.kind !== 'meet' || !a.met) want[a.npc] = want[a.npc] || ['🧺', ready ? 'good' : ''];
    }
    for (const id of Object.keys(this.marks)) if (!want[id]) setBubble(this.marks[id], null);
    for (const [id, [icon, tone]] of Object.entries(want)) {
      const n = g.npcs.byId[id]; if (!n || !n.ch) continue;
      let m = this.marks[id]; if (!m || m.parent !== n.ch.root) { m = this.marks[id] = makeBubble(0.55); m.position.set(0, 2.85, 0); n.ch.root.add(m); }
      const near = g.players.some((p) => p && p.loc === n.loc && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 30);
      setBubble(m, n.visible && !n.away && near && !(n.say && n.sayT > 0) ? icon : null, tone);
    }
  }
  /** Umbrella errands: a pick-up point at the resident's front door. */
  doors() {
    const g = this.game, live = new Set();
    for (const a of this.data.list) if (a.kind === 'fetch' && !a.carrying) {
      const id = 'fetch_' + a.id; live.add(id); if (g.interactions.items.has(id)) continue;
      const b = g.world.buildings[a.at]; if (!b) continue;
      g.interactions.add({ id, pos: { x: b.door.x, y: b.y, z: b.door.z }, r: 2.4, prio: 0.8, label: () => (a.carrying ? null : `☂️ Pick up ${first(a.npc)}'s umbrella`), act: (p) => { a.carrying = true; g.audio.sfx('pickup'); g.toast(p, `☂️ Got it. Now find ${first(a.npc)} – they're getting soaked.`); const n = g.npcs.byId[a.npc]; if (n) p.rec.pin = { x: n.pos.x, z: n.pos.z, name: first(a.npc) }; } });
    }
    for (const id of [...g.interactions.items.keys()]) if (id.startsWith('fetch_') && !live.has(id)) g.interactions.remove(id);
  }
  // ------------------------------------------------------------ lost pets: out in the world until you bring them home
  pets(dt) {
    const g = this.game, W = g.world;
    for (const a of this.data.list) if (a.kind === 'lost' && !this.lost[a.id]) {
      const view = createPet(petLook(a.pet, a.seed, a.breed)); g.scene.add(view.root);
      const L = this.lost[a.id] = { a, view, pos: new THREE.Vector3(a.x, W.height(a.x, a.z), a.z), yaw: Math.random() * 6.28, speed: 0, state: 'sit', stateT: 2, follow: null, home: 0, callT: 0 };
      g.interactions.add({ id: 'lostpet_' + a.id, pos: () => ({ x: L.pos.x, y: L.pos.y, z: L.pos.z }), r: 2.2, prio: 0.7,
        label: (p) => (L.follow === p || L.home ? null : `🐾 ${L.follow ? 'Take' : 'Pick up'} ${a.petName}`),
        act: (p) => { L.follow = p; L.state = 'happy'; L.stateT = 1.2; g.pets && g.pets.voice(a.pet, L.pos, 1); g.toast(p, `🐾 ${a.petName} is following you. Take them back to ${first(a.npc)}.`); p.rec.pin = { x: g.npcs.byId[a.npc].pos.x, z: g.npcs.byId[a.npc].pos.z, name: first(a.npc) }; } });
    }
    for (const id of Object.keys(this.lost)) {
      const L = this.lost[id], a = L.a, open = this.data.list.includes(a);
      if (!open && !(L.home > 0)) { const q = g.npcPets && g.npcPets.of(a.npc); if (q) { q.pos.copy(L.pos); q.placed = true; } g.scene.remove(L.view.root); g.interactions.remove('lostpet_' + id); delete this.lost[id]; continue; }
      const owner = g.npcs.byId[a.npc];
      let goal = null, sp = 4.8, stop = 1.6;
      if (L.home > 0) { L.home -= dt; if (owner) { goal = owner.pos; stop = 1; } L.state = 'jumpup'; }
      else if (L.follow) {
        const p = L.follow;
        if (!p || p.loc !== 'world' || Math.hypot(p.pos.x - L.pos.x, p.pos.z - L.pos.z) > 40) L.state = 'sit';
        else goal = p.pos;
        if (p.vehicle) { L.pos.set(p.pos.x - Math.sin(p.yaw) * 2, 0, p.pos.z - Math.cos(p.yaw) * 2); goal = null; } // hops in the back
        if (owner && owner.loc === 'world' && owner.visible && Math.hypot(owner.pos.x - L.pos.x, owner.pos.z - L.pos.z) < 3.5) { this.complete(p, a); L.home = 2.4; g.toast(p, `🐾 ${a.petName} is home! ${first(a.npc)} is over the moon.`, 'big'); }
      } else {
        // wanders a little where it got lost, and calls out when someone comes near
        const near = g.players.filter((p) => p && p.loc === 'world').reduce((m, p) => Math.min(m, Math.hypot(p.pos.x - L.pos.x, p.pos.z - L.pos.z)), 1e9);
        L.callT -= dt; if (near < 35 && L.callT < 0) { L.callT = 5 + Math.random() * 4; g.pets && g.pets.voice(a.pet, L.pos, near < 15 ? 1 : 0.6); }
        L.stateT -= dt;
        if (L.stateT < 0 && !L.goal) { if (Math.random() < 0.35) { const ang = Math.random() * 6.28; L.goal = { x: a.x + Math.cos(ang) * 3, z: a.z + Math.sin(ang) * 3 }; } else { L.state = pick(a.pet === 'cat' ? ['sit', 'groom', 'loaf'] : ['sit', 'sniff', 'lie']); L.stateT = 3 + Math.random() * 4; } }
        if (L.goal) { goal = L.goal; sp = 1.4; stop = 0.5; }
      }
      let moving = false;
      if (goal && g.pets) moving = g.pets.walk(L, goal, sp, dt, 'world', stop);
      if (L.goal && !moving) { L.goal = null; L.state = 'idle'; L.stateT = 1 + Math.random() * 2; }
      L.pos.y = W.height(L.pos.x, L.pos.z);
      L.view.update(dt, { speed: moving ? L.speed : 0, state: moving ? 'walk' : L.state, look: 0 });
      L.view.root.position.copy(L.pos); L.view.root.rotation.y = L.yaw;
    }
  }
  // ------------------------------------------------------------ meet-ups: they head to the spot; be there
  meets(dt) {
    const g = this.game, day = g.state.day, h = g.state.hour;
    for (const a of this.data.list.slice()) {
      if (a.kind !== 'meet') continue;
      const n = g.npcs.byId[a.npc]; if (!n) continue;
      const late = day > a.mday || (day === a.mday && h > a.hour + 1.5), on = day === a.mday && h >= a.hour - 0.5 && !late;
      if (late) {
        if (n.eventDest && n.eventDest.meet) { n.eventDest = null; g.npcs.resume(n); }
        g.npcs.remember(a.npc, `I waited at ${a.place} and nobody came`, { own: true }); this.data.list = this.data.list.filter((x) => x !== a); continue;
      }
      if (!on || n.talkingTo || n.companion) continue;
      if (!n.eventDest || !n.eventDest.meet) { if (n.eventDest) continue; n.eventDest = { x: a.x, z: a.z, loc: 'world', meet: true, faceYaw: Math.random() * 6.28 }; n.dest = n.eventDest; n.wpt = null; }
      if (Math.hypot(n.pos.x - a.x, n.pos.z - a.z) > 5) continue;
      const p = g.players.find((q) => q && q.loc === 'world' && !q.dialog && !q.vehicle && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 4);
      if (!p || a.met) continue;
      a.met = true; n.ch.face.expression = 'happy'; n.exprT = 2; n.anim.play('wave', 1.2);
      const rels = Object.entries(NPC_BY_ID[a.npc].relations || {}).filter(([o]) => NPC_BY_ID[o]), rel = rels.length ? pick(rels) : null;
      const lines = [`You came! I wasn't sure you would.`, pick(MEET_TALK[a.key] || MEET_TALK.park),
        rel ? (/rival/.test(rel[1]) ? `${first(rel[0])} and I don't get on. Long story. Very long story.` : /friend/.test(rel[1]) ? `${first(rel[0])} is my best friend, you know. Don't tell them I said that.` : `I've known ${first(rel[0])} for years. We go way back.`) : `I don't really have anything big to say. I just wanted the company.`,
        pick(['Same time next week? I\'m joking. Mostly.', 'Thanks. This was nice.', 'Right – I\'d better get on. Thank you for this.'])];
      g.dialogue.say(p, NPC_BY_ID[a.npc].name, lines, () => { this.complete(p, a); n.eventDest = null; g.npcs.resume(n); g.npcs.remember(a.npc, `${p.name} met me at ${a.place} just to talk`, { own: true, w: 2 }); });
    }
  }
  rows(p) {
    const g = this.game, L = this.data.list; if (!L.length) return [];
    return L.map((a, i) => { const n = g.npcs.byId[a.npc], ok = this.have(p, a), left = a.until - g.state.day;
      return { head: i === 0 ? `Requests · ${L.length} open${this.data.done ? ` · ${this.data.done} helped` : ''}` : undefined, label: `🧺 ${first(a.npc)}: ${this.need(a)}${ok ? ' ✓ ready' : ''}`, sub: `${a.text} ${fmtMoney(a.pay)} · ${left > 0 ? `${left + 1} days left` : 'last day'}. Choose to pin where they are.`,
        fn: n ? () => { const t = a.kind === 'deliver' && a.carrying ? g.npcs.byId[a.to] : null, L = a.kind === 'lost' && this.lost[a.id];
          if (t) { p.rec.pin = { x: t.pos.x, z: t.pos.z, name: first(a.to) }; g.toast(p, `📍 ${first(a.to)} pinned on your compass.`); return; }
          if (a.kind === 'fetch' && !a.carrying && g.world.buildings[a.at]) { const b = g.world.buildings[a.at]; p.rec.pin = { x: b.door.x, z: b.door.z, name: `${first(a.npc)}'s door` }; g.toast(p, `📍 ${first(a.npc)}'s front door pinned.`); return; }
          if (a.kind === 'split' && a.carrying) { const q = a.parts.find((x) => !x.done), t2 = q && g.npcs.byId[q.to]; if (t2) { p.rec.pin = { x: t2.pos.x, z: t2.pos.z, name: first(q.to) }; g.toast(p, `📍 ${first(q.to)} pinned on your compass.`); return; } }
          if (a.kind === 'meet') { p.rec.pin = { x: a.x, z: a.z, name: a.place }; g.toast(p, `📍 ${a.place} pinned on your compass.`); return; }
          if (L && !L.follow) { p.rec.pin = { x: a.x + 6, z: a.z - 5, name: `${a.petName}?` }; g.toast(p, `📍 Roughly where ${a.petName} was seen – listen out.`); return; }
          p.rec.pin = { x: n.pos.x, z: n.pos.z, name: first(a.npc) }; g.toast(p, `📍 ${first(a.npc)} pinned on your compass.`); } : null };
    });
  }
}
