// Pets: strays turn up around the valley – village dogs, Shiba Inus, Corgis, retrievers and beagles; village cats,
// Maine Coons, Siamese, tuxedos and calicos. Win their trust with daily hellos and treats, then bring them home.
//
// Every pet has two personality traits (data/pets.js) that shape what it does: how close it sticks, how often it
// naps or explores, whether it chases wildlife or hides behind you, whether it greets residents, begs or steals.
// It has needs (food, energy, fun, affection) that drift through the day and colour its mood, and a bond with
// each player that grows with care, play, walks and tricks – unlocking tricks and things to wear. Pets form
// their own relationships with each other (from wary hisses to napping together), with your wild companions
// and with residents, some of whom adore cats, some dogs, and who have favourites of their own.
import * as THREE from 'three';
import { makeBubble, setBubble } from './bubbles.js';
import { createPet, petLook } from '../gen/pet.js';
import { BREEDS, TRAITS, TRAIT_KEYS, CLASHES, BOND, bondLevel, TRICKS, PET_ACC, COLLARS } from '../data/pets.js';
import { ITEMS } from '../data/items.js';
import { M } from '../render/materials.js';
import { damp, dampAngle, clamp, pick } from '../core/util.js';

const NAMES = {
  dog: ['Biscuit', 'Pepper', 'Bramble', 'Juniper', 'Rusty', 'Waffle', 'Tuppence', 'Bosun', 'Marmalade', 'Clover', 'Captain', 'Noodle', 'Sprocket', 'Maple', 'Kinako', 'Mochi', 'Toast', 'Pudding', 'Nori', 'Scout'],
  cat: ['Thimble', 'Sardine', 'Inkwell', 'Pickle', 'Saffron', 'Button', 'Wisp', 'Cinder', 'Fig', 'Velvet', 'Ziggy', 'Tansy', 'Moose', 'Bartholomew', 'Lady Grey', 'Dumpling', 'Pip', 'Sable', 'Comet', 'Miso'],
};
const DIG_FINDS = ['seashell', 'mushroom', 'chestnut', 'herb', 'seaglass', 'brass', 'pearl'];
const CAT_GIFTS = ['feather', 'seashell', 'wildflower', 'blossom', 'seaglass', 'mushroom'];
const SMALL = new Set(['burrowling', 'lantern']), BIG = new Set(['mossback', 'glasshorn', 'tidewalker']);
const TRUST = 5, MAX_PETS = 4;
// who in town adores whom (everyone else is decided by their name)
const FONDNESS = { hollis: 'dog', teddy: 'dog', bettina: 'both', fennel: 'cat', agnes: 'cat', pim: 'dog' };
const TREATERS = new Set(['teddy', 'bettina']);
const fondOf = (id) => FONDNESS[id] || ['dog', 'cat', 'both', 'meh'][[...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4];
const LINES = {
  dog: ['Who\'s a good dog? You are!', 'Oh, I could just squish that face.', 'Hello, hello! Look at that wag!', 'That tail could power the workshop.'],
  cat: ['Well, aren\'t you elegant.', 'Hello, your majesty.', 'Purr for me? No? Fair enough.', 'Look at those whiskers!'],
  meh: ['Mind my boots, please.', 'Hm. It\'s… very lively.'],
};
const TRICK_FAIL = ['tilts {their} head, thinking hard.', 'sits instead. Close enough?', 'does a little spin, the wrong way.', 'yawns enormously.', 'looks at you, then at the horizon.', 'sneezes. Then wags.'];
const speedOf = (cat) => (cat ? 2.2 : 2.6);
const BUSY = new Set(['yawn', 'scratch', 'tailchase', 'kneed', 'bow', 'lean', 'nuzzle', 'jumpup', 'slowblink', 'eat', 'dig', 'happy', 'groom', 'bark', 'beg', 'hiss', 'shake', 'sit', 'loaf', 'lie', 'paw', 'spin', 'speak', 'roll', 'dead', 'boop', 'dance', 'pounce', 'stretch']);
const BRIEF = new Set(['yawn', 'scratch', 'tailchase', 'bow', 'nuzzle', 'jumpup', 'slowblink', 'kneed', 'happy', 'eat', 'beg', 'bark', 'hiss', 'shake', 'paw', 'spin', 'speak', 'roll', 'dead', 'boop', 'dance', 'pounce', 'stretch']);

const treatFor = (kind, inv) => {
  const ok = (k) => ITEMS[k] && (ITEMS[k].icon[0] === 'fish' || (kind === 'dog' && (k === 'pastry' || k === 'chestnut')));
  return Object.keys(inv).find((k) => inv[k] > 0 && ok(k));
};
const absH = (st) => st.day * 24 + st.hour;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const himHer = (r) => (r.look.kind === 'cat' ? 'her' : 'him'), heShe = (r) => (r.look.kind === 'cat' ? 'she' : 'he'), hisHer = (r) => (r.look.kind === 'cat' ? 'her' : 'his');
const itemName = (k) => (ITEMS[k] ? ITEMS[k].name.toLowerCase() : k);

export function rollTraits(kind, breed, r = Math.random) {
  const bias = (BREEDS[kind][breed] || {}).traits || [];
  const pool = [...bias, ...bias, ...TRAIT_KEYS];
  const a = pool[Math.floor(r() * pool.length)];
  let b = a, n = 0;
  while ((b === a || CLASHES.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) && n++ < 40) b = pool[Math.floor(r() * pool.length)];
  return [a, b];
}

export class Pets {
  constructor(game) { this.game = game; this.list = []; this.strays = {}; this.balls = []; }
  get data() {
    const st = this.game.state;
    const d = st.pets || (st.pets = { owned: [], strays: { cat: { trust: 0, day: -1 }, dog: { trust: 0, day: -1 } }, next: 1, rel: {}, adopted: 0 });
    d.rel = d.rel || {}; d.adopted = d.adopted || d.owned.length;
    return d;
  }
  /** Old saves: give pets breeds, traits, needs and a bond. */
  migrate(r) {
    if (!r.look.breed) r.look.breed = r.look.kind === 'cat' ? 'tabby' : 'mutt';
    if (!r.traits) r.traits = rollTraits(r.look.kind, r.look.breed);
    if (!r.bond) r.bond = { [r.owner]: (r.hearts || 3) * 6 };
    if (!r.needs) r.needs = { food: 0.8, energy: 0.8, fun: 0.6, love: 0.7 };
    r.daily = r.daily || {}; r.tricks = r.tricks || {}; r.friends = r.friends || {}; r.mode = r.mode || 'follow';
    return r;
  }
  has(r, t) { return r.traits.includes(t); }
  bondOf(r, slot) { return (r.bond && r.bond[slot]) || 0; }
  level(r) { return bondLevel(Math.max(0, ...Object.values(r.bond || { 0: 0 }))); }
  mood(r) { const n = r.needs; return clamp(n.food * 0.3 + n.energy * 0.2 + n.fun * 0.25 + n.love * 0.25, 0, 1); }
  /** A once-a-day (or max-a-day) allowance for a kind of care, per player. */
  daily(r, key, slot, max = 1) { const day = this.game.state.day; if (r.daily.day !== day) r.daily = { day }; const k = key + slot; r.daily[k] = (r.daily[k] || 0) + 1; return r.daily[k] <= max; }
  addBond(p, slot, n) {
    const r = p.rec, g = this.game;
    let k = 1 + (this.mood(r) - 0.5) * 0.6;
    if (this.has(r, 'independent')) k *= 0.8;
    if (this.has(r, 'timid')) k *= g.state.day - r.since < 3 ? 0.7 : 1.3;
    const before = this.level(r);
    if (n > 0 && g.skills && g.skills.has(g.players[slot], 'gentle')) k *= 1.25;
    r.bond[slot] = (r.bond[slot] || 0) + n * k;
    const after = this.level(r);
    if (after > before) {
      const q = g.players[slot] || g.players[r.owner];
      const unlocked = Object.values(TRICKS).filter((t) => t.lv === after && (t.both || t.kind === r.look.kind)).map((t) => t.name);
      const acc = PET_ACC.filter((a) => a.lv === after && a.id).map((a) => a.name.toLowerCase());
      const sub = [unlocked.length ? `New trick${unlocked.length > 1 ? 's' : ''}: ${unlocked.join(', ')}` : '', acc.length ? `Can now wear: ${acc.join(', ')}` : ''].filter(Boolean).join(' · ');
      g.banner(q, `🐾 ${r.name}: ${BOND[after].name}`, sub || 'Your bond grows stronger.');
      p.state = 'happy'; p.stateT = 2.5; this.voice(r.look.kind, p.pos, 0.8);
    }
  }

  // ------------------------------------------------------------ spawning
  strayHome(kind, n = 0) {
    const g = this.game;
    if (n > 0) { // later strays turn up around town instead
      const spots = ['plaza', 'park', 'beach', 'pier'].map((k) => g.world.places[k]).filter(Boolean);
      const s = spots[(n * 3 + (kind === 'cat' ? 1 : 0) + g.state.day) % spots.length];
      return { x: s.x + (kind === 'cat' ? 3 : -3), z: s.z + 3.5 };
    }
    const b = g.world.buildings.home, f = b.doorFace, c = Math.cos(f), s = Math.sin(f);
    const [fw, side] = kind === 'cat' ? [3.2, 3.5] : [5.5, -4.5];
    return { x: b.door.x + Math.sin(f) * fw + c * side, z: b.door.z + Math.cos(f) * fw - s * side };
  }
  load() {
    for (const p of this.list) this.despawn(p);
    for (const k of Object.keys(this.strays)) this.removeStray(k);
    for (const b of this.balls) b.mesh.parent && b.mesh.parent.remove(b.mesh);
    this.list = []; this.balls = [];
    for (const rec of this.data.owned) this.spawn(this.migrate(rec));
  }
  make(look) { const pet = createPet(look); this.game.scene.add(pet.root); return pet; }
  rebuild(p) {
    if (p.view) p.view.root.parent && p.view.root.parent.remove(p.view.root);
    p.view = this.make({ ...p.rec.look, collar: p.rec.collar || p.rec.look.collar, acc: p.rec.acc || null });
    if (p.carry) p.view.mouth.add(p.carry);
  }
  spawn(rec) {
    const g = this.game, o = g.players[rec.owner] || g.players.find(Boolean);
    const p = { rec, view: null, pos: new THREE.Vector3(), yaw: 0, speed: 0, loc: 'world', state: 'idle', stateT: 0, goal: null, leader: rec.owner, task: null, carry: null, cool: {} };
    this.rebuild(p);
    if (rec.mode === 'stay' && rec.stay) { p.loc = rec.stay.loc; p.pos.set(rec.stay.x, 0, rec.stay.z); }
    else { const start = o ? o.pos : this.strayHome(rec.look.kind); p.loc = o && (o.loc === 'world' || o.loc === 'home') ? o.loc : 'world'; p.pos.set(start.x + 1, o ? o.pos.y : 0, start.z + 1); }
    g.interactions.add({ id: 'pet_' + rec.id, pos: () => ({ x: p.pos.x, y: p.pos.y, z: p.pos.z }), r: 1.8, prio: 0.6, get loc() { return p.loc; },
      label: (q) => this.label(p, q), act: (q) => this.act(p, q) });
    this.list.push(p);
    return p;
  }
  despawn(p) { p.view.root.parent && p.view.root.parent.remove(p.view.root); this.game.interactions.remove('pet_' + p.rec.id); }
  leaderOf(p) { return this.game.players[p.leader] || this.game.players[p.rec.owner] || this.game.players.find(Boolean); }

  // ------------------------------------------------------------ strays and adoption
  ensureStray(kind) {
    const g = this.game, d = this.data, h = g.state.hour, st = d.strays[kind];
    const want = d.owned.length < MAX_PETS && h >= 7 && h < 20 && g.state.day >= 1 && true && (st.after === undefined || g.state.day >= st.after);
    if (want && !this.strays[kind]) {
      const n = d.owned.filter((r) => r.look.kind === kind).length;
      const look = st.look || (st.look = petLook(kind, 1000 + g.state.day * 17 + (kind === 'cat' ? 5 : 0) + n * 101));
      st.traits = st.traits || rollTraits(kind, look.breed);
      const at = this.strayHome(kind, n);
      const s = { kind, view: this.make(look), pos: new THREE.Vector3(at.x, g.world.height(at.x, at.z), at.z), home: at, yaw: Math.random() * 6, speed: 0, state: 'idle', stateT: 0, goal: null };
      g.interactions.add({ id: 'stray_' + kind, pos: () => ({ x: s.pos.x, y: s.pos.y, z: s.pos.z }), r: 2.2, prio: 0.6, label: (q) => this.strayLabel(kind, q), act: (q) => this.strayAct(kind, q) });
      this.strays[kind] = s;
    } else if (!want && this.strays[kind]) this.removeStray(kind);
  }
  removeStray(kind) { const s = this.strays[kind]; if (!s) return; s.view.root.parent && s.view.root.parent.remove(s.view.root); this.game.interactions.remove('stray_' + kind); delete this.strays[kind]; }
  strayName(kind) { const st = this.data.strays[kind], b = st.look && BREEDS[kind][st.look.breed]; return b && !['mutt', 'tabby'].includes(st.look.breed) ? b.name : kind; }
  strayLabel(kind, q) {
    const st = this.data.strays[kind], what = 'stray ' + this.strayName(kind);
    if (st.trust >= TRUST) return `Take the ${what} home`;
    if (treatFor(kind, q.rec.inv) && st.treatDay !== this.game.state.day) return `Offer the ${what} a treat`;
    return this.greeted(st, q) ? `The ${what} watches you` : `Say hello to the ${what}`;
  }
  /** One hello a day each: in co-op your partner gets their own (it counts for a little less). */
  greeted(st, q) { const day = this.game.state.day; return (st.by ? st.by[q.slot] : st.day) === day;
  }
  strayAct(kind, q) {
    const g = this.game, st = this.data.strays[kind], s = this.strays[kind], day = g.state.day, what = this.strayName(kind);
    if (!s || !st) return; // wandered off (nightfall) between the prompt and the press
    const tr = st.traits || [], timid = tr.includes('timid'), social = tr.includes('social') || tr.includes('cuddly');
    if (st.trust >= TRUST) return this.adopt(kind, q);
    const treat = treatFor(kind, q.rec.inv);
    if (treat && st.treatDay !== day) {
      q.give(treat, -1); st.treatDay = day; st.trust = Math.min(TRUST, st.trust + (tr.includes('greedy') ? 3 : 2));
      s.state = 'eat'; s.stateT = 2.5; q.anim.play('interact', 0.6);
      g.toast(q, `The ${what} gobbles the ${itemName(treat)}. ${this.trustLine(st.trust, what)}`); g.audio.sfx('pickup');
    } else if (!this.greeted(st, q)) {
      const second = st.day === day; st.day = day; (st.by || (st.by = {}))[q.slot] = day;
      st.trust = Math.min(TRUST, st.trust + (social ? 2 : timid ? 0.5 : 1) * (second ? 0.5 : 1));
      s.state = timid && st.trust < 2 ? 'sit' : 'happy'; s.stateT = 2; q.anim.play('wave', 1);
      g.toast(q, `You crouch and hold out a hand. ${this.trustLine(st.trust, what)}${tr.length ? ` It seems ${tr.map((t) => TRAITS[t].name.toLowerCase()).join(' and ')}.` : ''}`);
      this.voice(kind, s.pos, 0.7);
    } else { s.state = 'sit'; s.stateT = 2; g.toast(q, `The ${what} has had enough fuss for today. Come back tomorrow${treat ? '' : ' – maybe with a treat'}.`); }
    if (st.trust >= TRUST) g.banner(q, kind === 'cat' ? '🐈 The cat trusts you' : '🐕 The dog trusts you', 'It follows you to the door. Take it home?');
  }
  trustLine(t, what) {
    return t >= TRUST ? `The ${what} leans against your legs.` : t >= 3 ? `The ${what} lets you scratch behind its ears.` : t >= 2 ? `The ${what} sniffs your fingers.` : `The ${what} keeps its distance, but doesn't run.`;
  }
  adopt(kind, q) {
    const g = this.game, d = this.data, look = d.strays[kind].look;
    if (d.owned.length >= MAX_PETS) { g.toast(q, 'Your house is full of pets already – four is plenty!'); return; }
    const taken = new Set(d.owned.map((r) => r.name));
    const names = NAMES[kind].filter((n) => !taken.has(n)).sort(() => Math.random() - 0.5).slice(0, 6);
    const opts = names.map((n) => ({ label: n, fn: () => { g.dialogue.close(q); this.finishAdopt(kind, q, n); } }));
    opts.push({ label: 'Not yet', fn: () => g.dialogue.close(q) });
    const bn = BREEDS[kind][look.breed].name;
    q.dialog = { kind: 'shop', title: kind === 'cat' ? '🐈 A new friend' : '🐕 A new friend', sub: bn, text: `The ${bn.toLowerCase()} wants to come home with you. What will you call ${kind === 'cat' ? 'her' : 'him'}?`, sel: 0, options: opts };
  }
  finishAdopt(kind, q, name) {
    const g = this.game, d = this.data, st = d.strays[kind];
    if (d.owned.length >= MAX_PETS || !st.look) return;
    const rec = this.migrate({ id: d.next++, name, look: st.look, traits: st.traits || rollTraits(kind, st.look.breed), owner: q.slot, since: g.state.day, bond: { [q.slot]: 10 } });
    d.owned.push(rec); d.adopted++;
    const s = this.strays[kind]; const at = s ? s.pos.clone() : null;
    this.removeStray(kind);
    d.strays[kind] = { trust: 0, day: -1, after: g.state.day + 2 };
    for (const o of this.list) this.relInit(o.rec, rec);
    const p = this.spawn(rec); if (at) p.pos.copy(at);
    p.state = 'happy'; p.stateT = 3; this.voice(kind, p.pos, 1);
    g.banner(q, `${kind === 'cat' ? '🐈' : '🐕'} Welcome home, ${name}!`, `${name} seems ${rec.traits.map((t) => TRAITS[t].name.toLowerCase()).join(' and ')}. Talk to ${himHer(rec)} to pet, play, brush and teach tricks.`);
    g.npcs && g.npcs.rememberAll && g.npcs.rememberAll(`${q.name} adopted a ${kind} called ${name}`);
    g.bus.emit('petAdopted', { p: q, kind, name });
  }
  relKey(a, b) { return a.id < b.id ? a.id + '-' + b.id : b.id + '-' + a.id; }
  relInit(a, b) {
    let v = a.look.kind === b.look.kind ? 0.2 : 0;
    for (const r of [a, b]) { if (r.traits.includes('timid')) v -= 0.35; if (r.traits.includes('social')) v += 0.2; if (r.traits.includes('independent') && r.look.kind === 'cat') v -= 0.15; }
    this.data.rel[this.relKey(a, b)] = clamp(v, -0.8, 0.6);
  }
  rel(a, b) { const k = this.relKey(a, b); if (this.data.rel[k] === undefined) this.relInit(a, b); return this.data.rel[k]; }

  // ------------------------------------------------------------ talking to your pet
  label(p, q) {
    const r = p.rec;
    if (p.loot) return `Get your ${itemName(p.loot)} back from ${r.name}`;
    if (this.game.petLife && this.game.petLife.offered(p)) return `Throw the ball for ${r.name}`;
    if (p.task && p.task.type === 'fetch' && p.task.phase === 'wait') return `Throw the ball for ${r.name}`;
    return `🐾 ${r.name} · ${BOND[this.level(r)].name}`;
  }
  act(p, q) {
    const g = this.game, r = p.rec;
    if (p.loot) {
      q.give(p.loot, 1); g.toast(q, `Got it back! ${r.name} looks very pleased with ${r.look.kind === 'cat' ? 'herself' : 'himself'}.`);
      p.loot = null; this.setCarry(p, null); p.state = 'happy'; p.stateT = 2; r.needs.fun = Math.min(1, r.needs.fun + 0.3);
      if (this.daily(r, 'chase', q.slot)) this.addBond(p, q.slot, 2);
      return;
    }
    if (g.petLife && g.petLife.offered(p)) { g.petLife.took(p); return this.throwBall(p, q); }
    if (p.task && p.task.type === 'fetch' && p.task.phase === 'wait') return this.throwBall(p, q);
    this.menu(p, q);
  }
  menu(p, q) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat', it = himHer(r);
    const close = () => g.dialogue.close(q), after = (fn) => () => { close(); fn(); };
    const o = [{ label: `🤚 Pet ${r.name}`, fn: after(() => this.pat(p, q)) }];
    const treat = treatFor(r.look.kind, q.rec.inv);
    if (treat) o.push({ label: `🍖 Give ${it} a treat (${ITEMS[treat].name})`, fn: after(() => this.treat(p, q, treat)) });
    o.push({ label: cat ? '🪶 Play with the feather wand' : '🎾 Play fetch', fn: after(() => (cat ? this.wand(p, q) : this.throwBall(p, q))) });
    o.push({ label: `🪮 Brush ${it}`, fn: after(() => this.brush(p, q)) });
    o.push({ label: `🤗 Cuddle ${it}`, fn: after(() => this.cuddle(p, q)), disabled: q.mode !== 'foot' });
    const lv = this.level(r);
    if (Object.values(TRICKS).some((t) => (t.both || t.kind === r.look.kind) && t.lv <= lv)) o.push({ label: '✨ Tricks…', fn: () => this.trickMenu(p, q) });
    o.push(r.mode === 'stay' || p.leader !== q.slot
      ? { label: '🐾 Come along', fn: after(() => { r.mode = 'follow'; r.stay = null; p.leader = q.slot; p.state = 'happy'; p.stateT = 1.2; g.toast(q, `${r.name} trots over to you.`); }) }
      : { label: '🏠 Stay here', fn: after(() => { r.mode = 'stay'; r.stay = { loc: p.loc, x: p.pos.x, z: p.pos.z }; p.state = 'sit'; p.stateT = 3; g.toast(q, `${r.name} sits and waits.${this.has(r, 'loyal') ? ` ${cat ? 'She' : 'He'} won't take ${hisHer(r)} eyes off you as you go.` : ''}`); }) });
    o.push({ label: '🎀 Style…', fn: () => this.styleMenu(p, q) });
    o.push({ label: `📋 How is ${r.name}?`, fn: () => this.status(p, q) });
    o.push({ label: 'Close', fn: close });
    q.dialog = { kind: 'shop', title: `${cat ? '🐈' : '🐕'} ${r.name}`, sub: `${BREEDS[r.look.kind][r.look.breed].name} · ${BOND[lv].name}`, text: this.moodLine(p), sel: 0, options: o };
  }
  moodLine(p) {
    const r = p.rec, n = r.needs, name = r.name;
    if (n.food < 0.3) return `${name} keeps glancing at you, then at where the food usually is.`;
    if (n.energy < 0.25) return `${name} can barely keep ${hisHer(r)} eyes open.`;
    if (n.fun < 0.3) return `${name} is bored and would love a game.`;
    if (n.love < 0.3) return `${name} leans against your legs, wanting a fuss.`;
    const m = this.mood(r);
    return m > 0.8 ? `${name} is as happy as can be.` : m > 0.55 ? `${name} is content.` : `${name} seems a bit out of sorts.`;
  }
  status(p, q) {
    const g = this.game, r = p.rec, n = r.needs;
    const bar = (v) => '●'.repeat(Math.round(v * 5)) + '○'.repeat(5 - Math.round(v * 5));
    const bonds = g.players.filter(Boolean).map((pl) => { const pts = this.bondOf(r, pl.slot), l = bondLevel(pts), nx = BOND[l + 1]; return `${pl.name}: ${BOND[l].name}${nx ? ` (${Math.floor(pts)}/${nx.at})` : ''}`; }).join(' · ');
    const fav = Object.entries(r.friends).sort((a, b) => b[1] - a[1])[0];
    const favN = fav && fav[1] >= 2 && g.npcs.byId[fav[0]] ? g.npcs.byId[fav[0]].def.name.replace(/".*" /, '').split(' ')[0] : null;
    const pals = this.list.filter((o) => o !== p).map((o) => { const v = this.rel(r, o.rec); return `${o.rec.name} (${v > 0.7 ? 'best pals' : v > 0.3 ? 'friends' : v > -0.1 ? 'getting along' : 'still wary'})`; });
    const text = [
      r.traits.map((t) => `${TRAITS[t].icon} ${TRAITS[t].name} – ${TRAITS[t].desc}`).join('  '),
      `Food ${bar(n.food)} · Energy ${bar(n.energy)} · Fun ${bar(n.fun)} · Affection ${bar(n.love)}`,
      `Bond – ${bonds}`,
      favN ? `Favourite resident: ${favN}.` : '', pals.length ? `Other pets: ${pals.join(', ')}.` : '',
      `Part of the family since day ${r.since}.`,
    ].filter(Boolean).join('\n');
    q.dialog = { kind: 'shop', title: `📋 ${r.name}`, sub: BREEDS[r.look.kind][r.look.breed].name, text, sel: 0, options: [{ label: 'Back', fn: () => this.menu(p, q) }, { label: 'Close', fn: () => g.dialogue.close(q) }] };
  }
  trickMenu(p, q) {
    const g = this.game, r = p.rec, lv = this.level(r);
    const o = Object.entries(TRICKS).filter(([, t]) => t.both || t.kind === r.look.kind).map(([id, t]) => (t.lv <= lv
      ? { label: `${t.name}${r.tricks[id] ? ` · practised ×${r.tricks[id]}` : ' · new!'}`, fn: () => { g.dialogue.close(q); this.trick(p, q, id); } }
      : { label: `🔒 ${t.name}`, hint: `Unlocks at “${BOND[t.lv].name}”.`, disabled: `Bond: ${BOND[t.lv].name}`, fn: () => {} }));
    o.push({ label: 'Back', fn: () => this.menu(p, q) });
    q.dialog = { kind: 'shop', title: `✨ ${r.name}'s tricks`, sub: BOND[lv].name, text: 'Practice makes perfect – a happy pet listens better.', sel: 0, options: o };
  }
  styleMenu(p, q, sel = 0) {
    const g = this.game, r = p.rec, lv = this.level(r);
    const o = PET_ACC.map((a, i) => (a.lv <= lv ? { label: `${(r.acc || null) === a.id ? '✓ ' : ''}${a.name}`, fn: () => { r.acc = a.id; this.rebuild(p); g.audio.sfx('tick'); this.styleMenu(p, q, i + 1); } }
      : { label: `🔒 ${a.name}`, disabled: `Bond: ${BOND[a.lv].name}`, fn: () => {} }));
    o.unshift({ label: `Collar: ${r.collar || r.look.collar} ▸`, fn: () => { const c = r.collar || r.look.collar; r.collar = COLLARS[(COLLARS.indexOf(c) + 1) % COLLARS.length]; this.rebuild(p); g.audio.sfx('tick'); this.styleMenu(p, q, 0); } });
    o.push({ label: 'Back', fn: () => this.menu(p, q) });
    q.dialog = { kind: 'shop', title: `🎀 ${r.name}`, sub: 'Collar and wearables', text: 'More to wear as your bond grows.', sel, options: o };
  }
  pat(p, q) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat';
    r.needs.love = Math.min(1, r.needs.love + 0.3);
    if (this.daily(r, 'pet', q.slot)) this.addBond(p, q.slot, this.has(r, 'cuddly') ? 4 : 3);
    p.state = cat ? (this.has(r, 'cuddly') ? 'loaf' : 'sit') : this.has(r, 'cuddly') ? 'roll' : 'happy'; p.stateT = 2.4; this.face(p, q);
    g.toast(q, cat ? (this.has(r, 'independent') ? `${r.name} tolerates exactly three strokes, then walks off. A great honour.` : `${r.name} purrs and headbutts your hand. ♥`) : this.has(r, 'cuddly') ? `${r.name} flops over for belly rubs. ♥` : `${r.name} wags so hard ${heShe(r)} nearly falls over. ♥`);
    q.anim.play('interact', 0.6); this.voice(r.look.kind, p.pos, 0.6, true); if (g.petLife) g.petLife.jealous(q, p);
  }
  treat(p, q, item) {
    const g = this.game, r = p.rec;
    q.give(item, -1); r.needs.food = Math.min(1, r.needs.food + 0.3);
    if (this.daily(r, 'treat', q.slot)) this.addBond(p, q.slot, this.has(r, 'greedy') ? 4 : 2);
    p.state = 'eat'; p.stateT = 2.2; this.face(p, q);
    g.toast(q, `${r.name} crunches the ${itemName(item)}${this.has(r, 'greedy') ? ' and immediately looks for more' : ' happily'}.`);
    q.anim.play('interact', 0.6);
  }
  brush(p, q) {
    const g = this.game, r = p.rec, fluffy = ['maineCoon', 'retriever', 'shiba'].includes(r.look.breed);
    r.needs.love = Math.min(1, r.needs.love + 0.35);
    if (this.daily(r, 'brush', q.slot)) this.addBond(p, q.slot, (fluffy ? 3 : 2) * (this.has(r, 'cuddly') ? 1.5 : 1));
    p.state = r.look.kind === 'cat' ? 'loaf' : 'lie'; p.stateT = 3; this.face(p, q);
    g.toast(q, fluffy ? `You brush out enough fluff to make a whole other ${r.look.kind}. ${r.name} is delighted.` : `${r.name} leans into the brush, eyes half closed.`);
    q.anim.play('interact', 1.6);
  }
  trick(p, q, id) {
    const g = this.game, r = p.rec, t = TRICKS[id], cat = r.look.kind === 'cat';
    const prac = r.tricks[id] || 0;
    const chance = clamp(0.5 + Math.min(0.3, prac * 0.05) + (this.mood(r) - 0.5) * 0.5 - (this.has(r, 'independent') ? 0.12 : 0) + (this.has(r, 'loyal') ? 0.08 : 0) - (cat ? 0.05 : 0), 0.25, 0.97);
    this.face(p, q); q.anim.play('wave', 0.8);
    if (Math.random() < chance) {
      r.tricks[id] = prac + 1; p.state = t.state; p.stateT = id === 'dance' ? 3.5 : 2.4;
      if (t.state === 'speak') this.voice(r.look.kind, p.pos, 1);
      if (this.daily(r, 'trick', q.slot, 5)) this.addBond(p, q.slot, 1.5);
      r.needs.fun = Math.min(1, r.needs.fun + 0.1);
      g.toast(q, `${r.name}: ${t.name}! ✨${prac === 0 ? ' First try!' : ''}`); g.audio.sfx('chime');
    } else { p.state = 'idle'; p.stateT = 1.5; p.tilt = 1.2; g.toast(q, `${r.name} ${pick(Math.random, TRICK_FAIL).replace('{their}', hisHer(r))}`); }
  }
  face(p, q) { p.yaw = Math.atan2(q.pos.x - p.pos.x, q.pos.z - p.pos.z); p.goal = null; if (p.task && p.task.type !== 'fetch') p.task = null; }
  /** Throw a ball; the dog chases it, brings it back and waits for another go. */
  throwBall(p, q) {
    const g = this.game, r = p.rec;
    if (r.look.kind !== 'dog') return;
    let ball = p.task && p.task.ball;
    if (!ball) { const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), M('enamel', 'mustard')); mesh.castShadow = true; ball = { mesh, vel: new THREE.Vector3(), pos: new THREE.Vector3(), loc: q.loc }; this.balls.push(ball); }
    ball.mesh.parent && ball.mesh.parent.remove(ball.mesh); g.scene.add(ball.mesh);
    const f = q.yaw, pow = q.loc === 'home' ? 3.2 : 7 + Math.random() * 3;
    ball.pos.set(q.pos.x + Math.sin(f) * 0.5, q.pos.y + 1.3, q.pos.z + Math.cos(f) * 0.5); ball.vel.set(Math.sin(f) * pow, 3.6, Math.cos(f) * pow); ball.loc = q.loc; ball.rest = false;
    p.task = { type: 'fetch', phase: 'chase', ball, by: q, t: 0, n: ((p.task && p.task.n) || 0) + 1 };
    q.anim.play('wave', 0.5); g.audio.sfx('jump');
    p.state = 'happy'; p.stateT = 0.3; p.goal = null; this.voice('dog', p.pos, 0.5, true);
  }
  wand(p, q) {
    p.task = { type: 'wand', by: q, t: 0, n: 0 }; p.goal = null;
    q.anim.play('wave', 1.5);
    this.game.toast(q, `You wiggle the feather wand. ${p.rec.name}'s pupils go enormous.`);
  }
  setCarry(p, item) {
    if (p.carry) { p.carry.parent && p.carry.parent.remove(p.carry); p.carry = null; }
    if (!item) return;
    const col = ITEMS[item] && ITEMS[item].icon[1] ? ITEMS[item].icon[1] : '#E8B84B';
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M('ceramic', col)); m.scale.set(1.4, 0.8, 1); p.view.mouth.add(m); p.carry = m;
  }
  /** A little porcelain voice: a two-note woof or a rising mew (purr when content). */
  voice(kind, pos, vol = 1, soft) {
    const A = this.game.audio; if (!A.ctx) return;
    let d = Infinity; for (const q of this.game.players) if (q) d = Math.min(d, Math.hypot(q.pos.x - pos.x, q.pos.z - pos.z));
    const v = Math.max(0, 1 - d / 30) * vol; if (v <= 0.02) return;
    if (kind === 'dog') { A.tone(260, 0.09, { type: 'square', vol: 0.05 * v, slide: 0.7 }); if (!soft) A.tone(240, 0.1, { type: 'square', vol: 0.05 * v, slide: 0.65, delay: 0.16 }); }
    else if (soft) A.tone(70, 0.6, { type: 'sawtooth', vol: 0.025 * v });
    else A.tone(620, 0.35, { type: 'triangle', vol: 0.05 * v, slide: 1.4 });
  }
  hiss() { const A = this.game.audio; if (A.ctx) A.burst(0.5, { vol: 0.06, freq: 3200, q: 0.6 }); }
  bedSpot(i = 0) { const H = this.game.homeDecor; const b = H && (H.firstOf('petBed') || H.firstOf('roundRug') || H.firstOf('rug')); return b ? { x: b.x + (i % 2 ? 0.45 : 0), z: b.z + (i > 1 ? 0.45 : 0) } : null; }

  // ------------------------------------------------------------ simulation
  update(dt) {
    const g = this.game; if (!g.started) return;
    this.ensureStray('cat'); this.ensureStray('dog');
    for (const s of Object.values(this.strays)) this.updateStray(s, dt);
    this.updateBalls(dt);
    const now = absH(g.state);
    for (const p of this.list) { this.needs(p, now); this.updatePet(p, dt); }
    this.social(dt);
  }
  needs(p, now) {
    const r = p.rec, n = r.needs, g = this.game;
    if (r.lastH === undefined) r.lastH = now;
    const h = clamp(now - r.lastH, 0, 14); r.lastH = now; if (h <= 0) return;
    const asleep = p.state === 'sleep' || h > 3; // a long skip means a night's sleep
    n.food = clamp(n.food - h * (this.has(r, 'greedy') ? 0.075 : 0.06), 0, 1);
    n.energy = clamp(n.energy + h * (asleep ? 0.25 : -(this.has(r, 'lazy') ? 0.07 : this.has(r, 'playful') ? 0.04 : 0.05)), 0, 1);
    n.fun = clamp(n.fun - h * (this.has(r, 'playful') ? 0.07 : this.has(r, 'lazy') ? 0.03 : 0.05), 0, 1);
    n.love = clamp(n.love - h * (this.has(r, 'cuddly') ? 0.06 : this.has(r, 'independent') ? 0.025 : 0.04), 0, 1);
    // a walk outdoors with you counts towards your bond (a little per in-game hour, a few hours a day)
    const L = this.leaderOf(p);
    if (L && p.loc === 'world' && L.loc === 'world' && r.mode !== 'stay' && Math.hypot(L.pos.x - p.pos.x, L.pos.z - p.pos.z) < 15) {
      p.walkH = (p.walkH || 0) + h; n.fun = Math.min(1, n.fun + h * 0.04);
      if (p.walkH >= 1) { p.walkH = 0; if (this.daily(r, 'walk', L.slot, 4)) this.addBond(p, L.slot, 1.5); }
    }
    // rain: a dog shakes itself off once the shower stops
    const rain = g.weather && g.weather.now.rain > 0.3 && p.loc === 'world';
    if (rain) p.wet = true; else if (p.wet && p.loc === 'world' && !p.task) { p.wet = false; if (r.look.kind === 'dog') { p.state = 'shake'; p.stateT = 1.4; } }
  }
  updateBalls(dt) {
    for (const b of this.balls) {
      if (b.rest || b.mesh.parent !== this.game.scene) continue;
      b.vel.y -= 14 * dt; b.pos.addScaledVector(b.vel, dt);
      if (b.loc === 'world') this.game.world.col.resolve(b.pos, 0.07, b.pos.y, 0.2, 'world');
      const gy = b.loc === 'world' ? this.game.world.height(b.pos.x, b.pos.z) : this.game.groundAt(b.pos.x, b.pos.z, 0.5, b.loc);
      if (b.pos.y < gy + 0.07) { b.pos.y = gy + 0.07; b.vel.y *= -0.45; b.vel.x *= 0.7; b.vel.z *= 0.7; if (Math.abs(b.vel.y) < 0.5 && Math.hypot(b.vel.x, b.vel.z) < 0.3) b.rest = true; }
      if (b.loc === 'home') { const it = this.game.interiors.get('home'), o = it.origin, w = it.def.w / 2 - 0.3, d = it.def.d / 2 - 0.3; if (Math.abs(b.pos.x - o.x) > w) { b.vel.x *= -0.6; b.pos.x = o.x + Math.sign(b.pos.x - o.x) * w; } if (Math.abs(b.pos.z - o.z) > d) { b.vel.z *= -0.6; b.pos.z = o.z + Math.sign(b.pos.z - o.z) * d; } }
      b.mesh.position.copy(b.pos);
    }
  }
  updateStray(s, dt) {
    const g = this.game, H = g.world.height;
    let near = Infinity, nearP = null; for (const q of g.players) if (q && q.loc === 'world') { const d = Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z); if (d < near) { near = d; nearP = q; } }
    s.view.root.visible = near < 90;
    if (near > 90) return;
    const st = this.data.strays[s.kind], timid = st.traits && st.traits.includes('timid');
    s.stateT -= dt;
    let moving = false;
    if (nearP && near < (timid ? 3.5 : 2.2) && st.trust < 2 && (nearP.speed > 4 || (timid && nearP.speed > 1.5))) { s.goal = { x: s.pos.x + (s.pos.x - nearP.pos.x) * 2, z: s.pos.z + (s.pos.z - nearP.pos.z) * 2 }; s.state = 'walk'; s.stateT = 1.5; }
    else if (nearP && near < 9 && near > 2.4 && st.trust >= 3 && s.stateT < 0) { s.goal = { x: nearP.pos.x, z: nearP.pos.z }; s.state = 'walk'; s.stateT = 1; }
    if (s.stateT < 0 && !s.goal) {
      if (Math.random() < 0.4) { const a = Math.random() * 6.28, rr = Math.random() * 3; s.goal = { x: s.home.x + Math.cos(a) * rr, z: s.home.z + Math.sin(a) * rr }; s.state = 'walk'; }
      else { s.state = pick(Math.random, s.kind === 'cat' ? ['sit', 'groom', 'lie', 'idle', 'loaf'] : ['sit', 'lie', 'idle', 'dig', 'sniff']); s.stateT = 3 + Math.random() * 5; }
    }
    if (s.goal) moving = this.walk(s, s.goal, s.kind === 'cat' ? 1.3 : 1.6, dt, 'world', 0.6);
    if (s.goal && !moving) { s.goal = null; s.state = 'idle'; s.stateT = 1 + Math.random() * 2; }
    s.pos.y = H(s.pos.x, s.pos.z);
    const look = nearP && near < 7 ? wrap(Math.atan2(nearP.pos.x - s.pos.x, nearP.pos.z - s.pos.z) - s.yaw) : 0;
    s.view.update(dt, { speed: moving ? s.speed : 0, state: moving ? 'walk' : s.state, look });
    s.view.root.position.copy(s.pos); s.view.root.rotation.y = s.yaw;
  }
  /** Step toward a goal with simple collision; returns true while still travelling. */
  walk(a, goal, speed, dt, loc, stop = 0.5) {
    const dist = Math.hypot(goal.x - a.pos.x, goal.z - a.pos.z);
    a.navT = (a.navT || 0) - dt;
    if (a.navT < 0 || !a.navGoal || Math.hypot(a.navGoal.x - goal.x, a.navGoal.z - goal.z) > 1.5) { a.navT = 0.6; a.navGoal = { x: goal.x, z: goal.z }; a.detour = loc === 'world' && dist > 2 ? this.game.world.col.detour(a.pos.x, a.pos.z, goal.x, goal.z, loc, 0.5) : null; }
    if (a.detour && Math.hypot(a.detour.x - a.pos.x, a.detour.z - a.pos.z) < 0.6) a.navT = 0;
    const aim = a.detour && dist > stop ? a.detour : goal, dx = aim.x - a.pos.x, dz = aim.z - a.pos.z;
    if (dist < stop) { a.speed = damp(a.speed, 0, 10, dt); return false; }
    a.speed = damp(a.speed, Math.min(speed, 1.2 + dist * 2), 5, dt);
    a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz) + (a.stuck > 0.8 ? 1.3 : 0), 8, dt);
    const ox = a.pos.x, oz = a.pos.z;
    a.pos.x += Math.sin(a.yaw) * a.speed * dt; a.pos.z += Math.cos(a.yaw) * a.speed * dt;
    this.game.world.col.resolve(a.pos, 0.22, a.pos.y, 0.6, loc);
    const prog = Math.hypot(a.pos.x - ox, a.pos.z - oz) / Math.max(dt, 1e-4);
    a.stuck = prog < a.speed * 0.3 ? (a.stuck || 0) + dt : Math.max(0, (a.stuck || 0) - dt * 2);
    if (a.stuck > 3) { a.stuck = 0; return false; }
    return true;
  }
  /** Personality → behaviour weights. */
  weights(r) {
    const h = (t) => r.traits.includes(t), cat = r.look.kind === 'cat';
    return {
      follow: (cat ? 4.5 : 3) + (h('loyal') ? -1.2 : 0) + (h('independent') ? 3 : 0) + (h('curious') ? 1 : 0),
      roam: (cat ? 7 : 5) * (h('curious') ? 1.8 : 1) * (h('independent') ? 1.5 : 1) * (h('loyal') ? 0.5 : 1),
      nap: (h('lazy') ? 2.5 : 1) * (h('playful') ? 0.5 : 1), play: (h('playful') ? 2.2 : 1) * (h('lazy') ? 0.4 : 1),
      chase: h('brave') || h('playful') ? 1 : h('timid') ? 0 : 0.4, social: h('social') ? 2 : h('timid') ? 0.2 : 1, mischief: h('mischievous') ? 1 : 0.1, vocal: h('vocal') ? 2 : 1,
    };
  }
  updatePet(p, dt) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat', h = g.state.hour, W = this.weights(r);
    const o = this.leaderOf(p); if (!o) return;
    const night = h >= 21.5 || h < 6;
    p.stateT -= dt;
    for (const k in p.cool) p.cool[k] -= dt;
    // follow its person indoors and out (it waits outside shops, caves and the workshop)
    const followable = r.mode !== 'stay' && (o.loc === 'world' || o.loc === 'home');
    if (followable && o.loc !== p.loc) {
      p.lagT = (p.lagT || 0) + dt;
      if (p.lagT > 0.9) {
        if (p.task && p.task.type === 'fetch') this.endFetch(p);
        p.loc = o.loc; const b = o.yaw + Math.PI; p.pos.set(o.pos.x + Math.sin(b) * 1.2, o.pos.y, o.pos.z + Math.cos(b) * 1.2); p.yaw = o.yaw; p.state = 'happy'; p.stateT = 1.2; p.goal = null; p.lagT = 0; p.task = null;
      }
    } else p.lagT = 0;
    const same = o.loc === p.loc;
    let d = same ? Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) : Infinity;
    if (p.agil) { this.game.park.agility.drive(p, o, dt); return; }
    if (p.show) { this.game.park.band.drivePet(p, dt); return; }
    // settling beside you when you sit, and coming back to life when you get up
    // …or settle in for anything slow you're doing: the wheel, a sandcastle, the easel, a kite, a fishing line
    const pt = g.pastimes, busyStill = o.emote === 'kneel' || o.emote === 'stool' || !!o.fishing || !!(pt && (pt.paint[o.slot] || pt.kites[o.slot]));
    const seated = (o.emote === 'bench' || o.emote === 'sit' || o.emote === 'swing' || busyStill) && same && d < 16 && r.mode !== 'stay';
    if (seated && busyStill && p.settle) { p.keepT = (p.keepT || 0) + dt; if (p.keepT > 20 && this.daily(r, 'keepco', o.slot)) { this.addBond(p, o.slot, 0.3); g.toast(o, `${r.look.kind === 'cat' ? '🐈' : '🐕'} ${r.name} kept you company. +bond`); } } else if (!seated) p.keepT = 0;
    if (p.settle && !seated) { p.settle = false; p.goal = null; p.state = 'happy'; p.stateT = 0.9; if (!cat && Math.random() < 0.5) this.voice('dog', p.pos, 0.4, true); }
    else if (seated && !p.settle && !p.goal && !p.task && !p.loot && !(BUSY.has(p.state) && p.stateT > 0 && p.state !== 'idle')) {
      p.settle = true; const side = r.id % 2 ? 1 : -1, b = o.yaw + side * 1.45;
      p.goal = { x: o.pos.x + Math.sin(b) * 0.85, z: o.pos.z + Math.cos(b) * 0.85, then: cat ? (this.has(r, 'cuddly') || this.level(r) >= 2 ? 'kneed' : 'loaf') : (this.level(r) >= 1 ? 'lean' : 'lie'), hold: 40, spd: speedOf(cat) };
    }
    // a big welcome when you come back after a while
    if (same && d > 12) p.apartT = (p.apartT || 0) + dt;
    else { if (same && d < 5 && (p.apartT || 0) > 9 && !p.task && !p.loot) { p.apartT = 0; p.goal = null; p.state = cat ? 'nuzzle' : 'jumpup'; p.stateT = 1.8; p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); this.voice(r.look.kind, p.pos, 0.8); if (this.daily(r, 'welcome', o.slot)) this.addBond(p, o.slot, 0.4); } else if (same && d < 5) p.apartT = 0; }
    if (followable && same && d > 32 && p.loc === 'world' && !p.loot) { const b = o.yaw + Math.PI; p.pos.set(o.pos.x + Math.sin(b) * 3, o.pos.y, o.pos.z + Math.cos(b) * 3); d = 3; p.goal = null; if (p.task && p.task.type === 'fetch') this.endFetch(p); }
    let vis = false; for (const q of g.players) if (q && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 90) vis = true;
    p.view.root.visible = vis;
    let moving = false;
    const speed = (cat ? 2.2 : 2.6) * (this.has(r, 'lazy') ? 0.85 : 1);
    const busy = BUSY.has(p.state) && p.stateT > 0;
    const run = (goal, spd, stop) => { const m = this.walk(p, goal, spd, dt, p.loc, stop); moving = moving || m; return m; };
    if (p.zoom > 0) p.zoom -= dt;
    if (p.task && p.task.type === 'fetch') moving = this.doFetch(p, o, dt);
    else if (p.task && p.task.type === 'wand') this.doWand(p, dt);
    else if (p.loot) { // ran off with something: keeps a cheeky distance until you come and get it
      if (same && d < 3 && p.stateT < 0) { run({ x: p.pos.x + (p.pos.x - o.pos.x) * 2, z: p.pos.z + (p.pos.z - o.pos.z) * 2 }, 4.2, 0.3); p.state = 'walk'; if (d < 1.4) p.stateT = 0.8; }
      else if (!moving && p.state === 'walk') { p.state = 'sit'; }
      p.lootT -= dt;
      if (p.lootT < 0) { o.give(p.loot, 1); g.toast(o, `${r.name} gets bored and drops your ${itemName(p.loot)} back at your feet.`); p.loot = null; this.setCarry(p, null); }
    }
    else if (p.state === 'eat' && p.goal) { if (!run(p.goal, speed, 0.45)) { p.goal = null; p.stateT = 3; } }
    else if (busy) { /* finishing an action */ }
    else if (p.loc === 'home' && night && same) {
      // bedtime: curl up in the pet bed (or on a rug), sharing with a pet it likes
      const idx = this.list.indexOf(p), friend = this.list.find((q) => q !== p && q.loc === 'home' && this.rel(r, q.rec) > 0.3);
      const room = g.interiors.get('home').origin, spot = this.bedSpot(friend ? idx : 0) || { x: room.x - 3.8 + idx * 0.8, z: room.z - 1.0 };
      if (run(spot, 1.4, 0.35)) p.state = 'walk'; else { p.state = 'sleep'; p.stateT = 0; }
    } else if (r.mode === 'stay') {
      if (r.stay && p.loc === r.stay.loc && Math.hypot(p.pos.x - r.stay.x, p.pos.z - r.stay.z) > 0.8) { run(r.stay, speed, 0.5); p.state = 'walk'; }
      else if (p.stateT < 0) { p.state = pick(Math.random, cat ? ['loaf', 'sit', 'groom', 'sleep'] : ['sit', 'lie', 'sleep', 'idle']); p.stateT = 4 + Math.random() * 6; }
    } else if (same) {
      const side = r.id % 2 ? 0.75 : -0.75, b = o.yaw + Math.PI + side, rr = this.has(r, 'loyal') ? 1.2 : 1.6;
      const want = { x: o.pos.x + Math.sin(b) * rr, z: o.pos.z + Math.cos(b) * rr };
      const snug = night || (cat && g.weather && g.weather.now.rain > 0.5);
      const tooFar = (d > W.follow * (snug ? 0.6 : 1) || (o.speed > 3 && d > 2.4)) && !(p.goal && p.goal.far && d < 14 && o.speed < 3);
      if (tooFar || (p.goal && p.goal.follow)) {
        p.goal = { ...want, follow: true };
        if (!run(p.goal, Math.min(8.5, Math.max(speed, o.speed * 1.08 + (d > 6 ? 2 : 0))), 0.6)) { p.goal = null; p.stateT = 0.6 + Math.random(); }
        p.state = moving ? 'walk' : 'idle';
      } else if (p.goal) {
        if (!run(p.goal, p.goal.spd || speed * 0.8, 0.5)) { p.state = p.goal.then || 'idle'; p.stateT = p.goal.hold || 1.5; p.goal = null; }
        else p.state = p.goal.state || 'walk';
      } else if (p.stateT < 0) this.choose(p, o, W, night);
      // the cat comes back from its wander with a find
      if (p.gift && !p.goal && cat) {
        p.gift = false; r.giftDay = g.state.day; const item = pick(Math.random, CAT_GIFTS); o.give(item, 1);
        g.toast(o, `${r.name} drops a ${itemName(item)} at your feet. A gift!`); this.voice('cat', p.pos, 0.6); p.state = 'sit'; p.stateT = 2.5;
        if (this.daily(r, 'gift', o.slot)) this.addBond(p, o.slot, 1);
      }
    } else if (p.stateT < 0) { p.state = this.has(r, 'loyal') ? 'sit' : pick(Math.random, ['sit', 'lie', 'groom', 'idle']); p.stateT = 4 + Math.random() * 4; } // waiting outside
    // the dog's dig turns something up
    if (p.dig && p.state === 'dig' && p.stateT < 0.2) {
      p.dig = false; r.digDay = g.state.day; const item = pick(Math.random, this.level(r) >= 4 ? [...DIG_FINDS, 'pearl', 'brass'] : DIG_FINDS); o.give(item, 1);
      g.toast(o, `${r.name} digs up ${ITEMS[item] ? ITEMS[item].name : item}! Good ${r.look.kind}.`); this.voice('dog', p.pos, 0.6); p.state = 'happy'; p.stateT = 1.5;
    }
    if (p.stateT < 0 && BRIEF.has(p.state)) p.state = 'idle';
    // height: the floor indoors, terrain or walkable tops outside
    p.pos.y = p.loc === 'world' ? Math.max(g.world.height(p.pos.x, p.pos.z), g.world.col.topAt(p.pos.x, p.pos.z, p.pos.y + 0.4, 'world')) : g.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.4, p.loc);
    const look = same && d < 8 ? wrap(Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z) - p.yaw) : 0;
    let tilt = 0; if (p.tilt > 0) { p.tilt -= dt; tilt = 0.4; }
    const vstate = moving ? (p.zoom > 0 ? 'zoom' : p.state === 'stalk' || p.state === 'sniff' ? p.state : 'walk') : p.state;
    p.view.update(dt, { speed: moving ? p.speed : 0, state: vstate, look, tilt, toward: same ? look : 0 });
    this.emote(p, vstate, same ? d : 99, dt);
    p.view.root.position.copy(p.pos); p.view.root.rotation.y = p.yaw;
  }
  /** A little emoji over the pet's head: asleep, hungry, bored, wet, adoring. */
  emote(p, state, d, dt) {
    if (!p.bub) { p.bub = makeBubble(0.5); p.bub.position.set(0, (p.view.height || 0.6) + 0.35, 0); p.view.root.add(p.bub); }
    const n = p.rec.needs, close = d < 9 && p.view.root.visible; let e = null, tone = '';
    if (close) {
      if (state === 'sleep') e = '💤';
      else if (state === 'yawn') e = '🥱';
      else if (state === 'lean' || state === 'nuzzle' || state === 'kneed' || state === 'slowblink') { e = '💗'; tone = 'good'; }
      else if (state === 'jumpup' || (state === 'happy' && d < 4)) { e = '❤️'; tone = 'good'; }
      else if (p.wet) e = '💦';
      else if (n.food < 0.28 && d < 6) e = '🍖';
      else if (n.fun < 0.25 && d < 6) e = '🎾';
      else if (state === 'tailchase') e = '❓';
    }
    p.bubT = (p.bubT || 0) + dt; if (e !== p.bubE) { p.bubE = e; p.bubT = 0; }
    if (e === '💤') { const k = (p.bubT % 3.2) / 3.2; setBubble(p.bub, e, tone); p.bub.position.y = (p.view.height || 0.6) + 0.3 + k * 0.22; }
    else { p.bub.position.y = (p.view.height || 0.6) + 0.35; setBubble(p.bub, e && (p.bubT < 3.5 || e === '🍖' || e === '🎾' || e === '💦') ? e : null, tone); }
  }
  /** Sit down together and have a proper cuddle. */
  cuddle(p, q) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat';
    if (g.emotes && q.mode === 'foot' && q.grounded) g.emotes.run(q, 'sit');
    const b = q.yaw + (r.id % 2 ? 1 : -1) * 1.1; p.goal = { x: q.pos.x + Math.sin(b) * 0.65, z: q.pos.z + Math.cos(b) * 0.65, then: cat ? 'kneed' : 'lean', hold: 9, spd: speedOf(cat) }; p.settle = false; p.task = null;
    r.needs.love = 1; r.needs.fun = Math.min(1, r.needs.fun + 0.1);
    if (this.daily(r, 'cuddle', q.slot)) this.addBond(p, q.slot, 1.4);
    if (g.cozy) g.cozy.tick('cuddle');
    this.voice(r.look.kind, p.pos, 0.5, true); g.audio.sfx('pickup', p.pos);
    g.toast(q, `🤗 You sit down together. ${r.name} settles against you${cat ? ' and starts to purr.' : ' with a happy sigh.'}`);
  }
  /** Bath time at a tub: dogs love the attention, cats… tolerate it. */
  bathe(p, q) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat', fresh = r.cleanDay === g.state.day;
    q.anim.play('interact', 1.2); g.audio.sfx('pickup', p.pos); p.goal = null; p.task = null; r.cleanDay = g.state.day;
    if (cat) { p.state = 'hiss'; p.stateT = 1.4; setTimeout(() => { p.state = 'groom'; p.stateT = 4; }, 1400); this.voice('cat', p.pos, 0.8); }
    else { p.state = 'shake'; p.stateT = 2.2; p.wet = false; this.voice('dog', p.pos, 0.5, true); }
    if (!fresh && this.daily(r, 'bath', q.slot)) this.addBond(p, q.slot, cat && !this.has(r, 'cuddly') ? 0.3 : 1.2);
    r.needs.love = Math.min(1, r.needs.love + 0.25);
    g.toast(q, cat ? `🛁 ${r.name} endures it with enormous dignity, then licks ${hisHer(r)} paw pointedly.` : `🛁 Splish splash! ${r.name} shakes ${hisHer(r)} fur all over everything. So fluffy now.`);
  }
  /** Idle choices, weighted by needs and personality. */
  choose(p, o, W, night) {
    const g = this.game, r = p.rec, cat = r.look.kind === 'cat', n = r.needs, day = g.state.day, out = p.loc === 'world';
    const opts = [];
    const add = (w, fn) => { if (w > 0) opts.push([w, fn]); };
    add(1.2, () => { p.state = cat ? pick(Math.random, ['sit', 'loaf', 'groom']) : pick(Math.random, ['sit', 'idle', 'sit']); p.stateT = 3 + Math.random() * 4; });
    add((1 - n.energy) * 3 * W.nap + (night ? 1.5 : 0), () => { p.state = n.energy < 0.3 ? 'sleep' : 'lie'; p.stateT = 6 + Math.random() * 8; });
    add(out ? W.roam * 0.15 : 0.3, () => { const a = Math.random() * 6.28, rr = 2 + Math.random() * (out ? W.roam : 2.5); p.goal = { x: o.pos.x + Math.cos(a) * rr, z: o.pos.z + Math.sin(a) * rr, state: 'sniff', then: 'idle', hold: 2 + Math.random() * 2, spd: cat ? 1.4 : 1.8 }; });
    add(0.25, () => { p.state = 'stretch'; p.stateT = 1.6; });
    // little fidgets that make it look alive
    const same = o.loc === p.loc, dd = same ? Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) : 99, lv = this.level(r), calm = same && dd < 3.4 && o.speed < 0.6;
    add(0.35 + (1 - n.energy) * 1.1 + (night ? 0.5 : 0), () => { p.state = 'yawn'; p.stateT = 2.3; });
    add(0.3, () => { p.state = 'scratch'; p.stateT = 2.4; });
    if (!cat) add(this.has(r, 'playful') ? 0.7 : 0.18, () => { p.state = 'tailchase'; p.stateT = 3.8; });
    if (!cat && same && dd < 6) add(this.has(r, 'playful') ? 0.7 : 0.25, () => { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.state = 'bow'; p.stateT = 1.8; this.voice('dog', p.pos, 0.4 * W.vocal, true); });
    if (cat) add(this.has(r, 'cuddly') || this.has(r, 'lazy') ? 0.55 : 0.2, () => { p.state = 'kneed'; p.stateT = 4.5; });
    if (calm && lv >= 1) {
      add(0.5 + lv * 0.25 + (this.has(r, 'cuddly') ? 0.9 : 0) + (this.has(r, 'loyal') ? 0.5 : 0), () => { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.state = 'lean'; p.stateT = 5 + Math.random() * 4; });
      add(cat ? 0.5 + lv * 0.15 : 0.25 + lv * 0.1, () => { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.state = 'nuzzle'; p.stateT = 1.6; if (this.daily(r, 'nuz', o.slot)) this.addBond(p, o.slot, 0.2); });
      if (cat && lv >= 2) add(0.8, () => { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.state = 'slowblink'; p.stateT = 2.4; });
      if (!cat && (this.has(r, 'playful') || lv >= 3)) add(0.3, () => { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); p.state = 'jumpup'; p.stateT = 1.5; this.voice('dog', p.pos, 0.5 * W.vocal, true); });
    }
    // bored: asks to play (begs / bats at your feet), or gets the zoomies
    add((1 - n.fun) * 1.5 * W.play, () => {
      const snow = g.weather && g.weather.snowing && g.weather.snowing();
      if (out && (Math.random() < 0.5 || snow)) { p.zoom = 3.5; const a = Math.random() * 6.28; p.goal = { x: o.pos.x + Math.cos(a) * 5, z: o.pos.z + Math.sin(a) * 5, state: 'walk', spd: 6.5, then: 'happy', hold: 1 }; n.fun = Math.min(1, n.fun + 0.05); }
      else { p.state = cat ? 'paw' : 'beg'; p.stateT = 2.5; this.voice(r.look.kind, p.pos, 0.5 * W.vocal); if (!(p.cool.ask > 0)) { p.cool.ask = 120; g.toast(o, `${r.name} wants to play!`); } }
    });
    add((1 - n.food) * 1.5 * (this.has(r, 'greedy') ? 2 : 1), () => { p.state = 'beg'; p.stateT = 2.5; this.voice(r.look.kind, p.pos, 0.4 * W.vocal); });
    add((1 - n.love) * 1.2, () => { p.goal = { x: o.pos.x, z: o.pos.z, then: cat ? 'boop' : 'happy', hold: 2 }; });
    add(W.vocal > 1 ? 0.3 : 0, () => { p.state = cat ? 'speak' : 'bark'; p.stateT = 1.2; this.voice(r.look.kind, p.pos, 0.7); });
    if (out && !cat && r.digDay !== day && !g.world.terrain.isRoad(p.pos.x, p.pos.z) && g.world.height(p.pos.x, p.pos.z) > 0.3) add(0.5 * (this.has(r, 'curious') ? 2 : 1), () => { p.state = 'dig'; p.stateT = 2.6; p.dig = true; });
    if (out && cat && r.giftDay !== day) add(0.35 * (this.has(r, 'curious') ? 2 : 1), () => { p.gift = true; const a = Math.random() * 6.28; p.goal = { x: p.pos.x + Math.cos(a) * 9, z: p.pos.z + Math.sin(a) * 9, state: 'sniff', then: 'idle', hold: 0.5 }; });
    // mischief: pinches something from your bag and dares you to chase
    if (out && W.mischief > 0.5 && r.lootDay !== day) {
      const items = Object.keys(o.rec.inv).filter((k) => o.rec.inv[k] > 0 && ['mushroom', 'herb', 'wildflower', 'feather', 'seashell', 'chestnut', 'berries', 'blossom', 'pastry'].includes(k));
      if (items.length) add(0.25, () => { const it = pick(Math.random, items); o.give(it, -1); p.loot = it; p.lootT = 45; r.lootDay = day; this.setCarry(p, it); p.stateT = 0; g.toast(o, `${r.name} has pinched your ${itemName(it)}! Catch ${himHer(r)}!`); this.voice(r.look.kind, p.pos, 0.6); });
    }
    // wildlife: chase the small ones (cats stalk them), bark at big ones – or hide behind you
    if (out) {
      const c = this.nearCreature(p, 14);
      if (c) {
        if (BIG.has(c.sid) && this.has(r, 'timid')) add(2, () => { p.goal = { x: o.pos.x - Math.sin(o.yaw) * 0.9, z: o.pos.z - Math.cos(o.yaw) * 0.9, then: 'sit', hold: 3 }; });
        else if (SMALL.has(c.sid) && W.chase > 0.2 && !c.following) add(1.4 * W.chase, () => {
          if (cat) p.goal = { x: c.pos.x, z: c.pos.z, state: 'stalk', spd: 0.9, then: 'pounce', hold: 0.6 };
          else { c.flee = 2.5; c.fleeFrom = p.pos.clone(); p.goal = { x: c.pos.x, z: c.pos.z, state: 'walk', spd: 6, then: 'happy', hold: 1 }; this.voice('dog', p.pos, 0.7 * W.vocal); }
        });
        else if (!cat && (W.vocal > 1 || this.has(r, 'brave'))) add(0.6, () => { p.yaw = Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z); p.state = 'bark'; p.stateT = 1.6; this.voice('dog', p.pos, 0.8); });
      }
    }
    // home: wander to the rug, the bowls, the cushions
    if (!out) {
      const H = g.homeDecor, spots = ['rug', 'roundRug', 'stripeRug', 'petBed', 'petBowl', 'floorCushions', 'catTree'].map((t) => H && H.firstOf(t)).filter(Boolean);
      if (spots.length) add(0.8, () => { const s = pick(Math.random, spots); p.goal = { x: s.x + (Math.random() - 0.5), z: s.z + 0.6 + Math.random() * 0.4, then: cat ? 'loaf' : 'lie', hold: 6 }; });
    }
    let x = Math.random() * opts.reduce((a, b) => a + b[0], 0);
    for (const [w, fn] of opts) { x -= w; if (x <= 0) { fn(); break; } }
    if (!p.goal && p.stateT < 0.5) p.stateT = 2 + Math.random() * 3;
  }
  nearCreature(p, R) {
    const w = this.game.wildlife; if (!w || !w.list) return null;
    let best = null, bd = R;
    for (const c of w.list) { if (!c.visible || c.loc !== 'world' || c.sp.hostile || c.resident || c.following) continue; const dd = Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z); if (dd < bd) { bd = dd; best = c; } }
    return best;
  }
  doFetch(p, o, dt) {
    const t = p.task, b = t.ball, g = this.game; t.t += dt;
    if (t.phase === 'chase') {
      if (!b.rest && t.t < 0.35) { p.state = 'happy'; return false; }
      const m = this.walk(p, b.pos, 6.5, dt, p.loc, 0.35); p.state = 'walk';
      if (!m && (b.rest || Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z) < 0.5) && b.pos.y - p.pos.y < 0.6) { t.phase = 'return'; b.rest = true; b.mesh.parent && b.mesh.parent.remove(b.mesh); p.view.mouth.add(b.mesh); b.mesh.position.set(0, 0, 0.02); this.voice('dog', p.pos, 0.3, true); }
      if (t.t > 15) this.endFetch(p);
      return m;
    }
    if (t.phase === 'return') {
      const q = t.by && t.by.loc === p.loc ? t.by : o;
      const m = this.walk(p, { x: q.pos.x + Math.sin(q.yaw) * 1.1, z: q.pos.z + Math.cos(q.yaw) * 1.1 }, 5, dt, p.loc, 0.6); p.state = 'walk';
      if (!m) {
        t.phase = 'wait'; t.t = 0; b.mesh.parent && b.mesh.parent.remove(b.mesh); g.scene.add(b.mesh);
        b.pos.set(p.pos.x + Math.sin(p.yaw) * 0.35, p.pos.y + 0.07, p.pos.z + Math.cos(p.yaw) * 0.35); b.mesh.position.copy(b.pos); b.rest = true;
        p.yaw = Math.atan2(q.pos.x - p.pos.x, q.pos.z - p.pos.z); p.state = 'beg'; p.stateT = 3;
        const r = p.rec; r.needs.fun = Math.min(1, r.needs.fun + 0.25); r.needs.energy = Math.max(0, r.needs.energy - 0.04);
        if (this.daily(r, 'fetch', q.slot, 3)) this.addBond(p, q.slot, 2.5);
        if (t.n === 1) g.toast(q, `${r.name} drops the ball at your feet and stares at it. Again?`);
      }
      return m;
    }
    if (t.phase === 'wait') { p.state = t.t < 3 ? 'beg' : 'sit'; if (t.t > 25 || (o.loc === p.loc && Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) > 12)) this.endFetch(p); }
    return false;
  }
  endFetch(p) { const b = p.task && p.task.ball; if (b) { b.mesh.parent && b.mesh.parent.remove(b.mesh); this.balls = this.balls.filter((x) => x !== b); } p.task = null; p.state = 'idle'; p.stateT = 1; }
  doWand(p, dt) {
    const t = p.task, q = t.by, r = p.rec; t.t += dt;
    if (q.loc !== p.loc) { p.task = null; return; }
    const f = q.yaw, wand = { x: q.pos.x + Math.sin(f) * 1.3 + Math.sin(t.t * 2.3) * 0.5, z: q.pos.z + Math.cos(f) * 1.3 + Math.cos(t.t * 1.7) * 0.4 };
    const cyc = t.t % 2.2;
    if (cyc < 1.3) { p.state = 'stalk'; p.yaw = dampAngle(p.yaw, Math.atan2(wand.x - p.pos.x, wand.z - p.pos.z), 8, dt); }
    else if (cyc < 1.75) { if (p.state !== 'pounce') t.n++; p.state = 'pounce'; this.walk(p, wand, 3, dt, p.loc, 0.2); }
    else p.state = 'paw';
    p.stateT = 0.5;
    if (t.t > 6.6) {
      p.task = null; p.state = 'happy'; p.stateT = 1.5; r.needs.fun = Math.min(1, r.needs.fun + 0.35); r.needs.energy = Math.max(0, r.needs.energy - 0.05);
      if (this.daily(r, 'wand', q.slot, 3)) this.addBond(p, q.slot, 2.5);
      this.game.toast(q, `${r.name} catches the feather ${t.n} time${t.n === 1 ? '' : 's'} and looks extremely proud.`);
    }
  }
  /** Pets with each other, wild companions and residents. */
  social(dt) {
    const g = this.game; this.socT = (this.socT || 0) - dt; const tick = this.socT < 0; if (tick) this.socT = 0.5;
    const free = (x) => !x.task && !x.loot && !x.goal && (x.state === 'idle' || x.state === 'sit') && x.stateT < 1 && x.rec.mode !== 'stay';
    // pet ↔ pet
    for (let i = 0; i < this.list.length; i++) for (let j = i + 1; j < this.list.length; j++) {
      const a = this.list[i], b = this.list[j]; if (a.loc !== b.loc) continue;
      const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z), k = this.relKey(a.rec, b.rec), v = this.rel(a.rec, b.rec);
      if (d < 5) this.data.rel[k] = clamp(v + dt * 0.0025 * (a.rec.traits.includes('social') || b.rec.traits.includes('social') ? 2 : 1), -1, 1);
      if (!tick) continue;
      if (v < -0.15 && d < 1.8) { // wary: the cat hisses (or the grumpier one huffs), the other backs off
        const [c, o] = a.rec.look.kind === 'cat' ? [a, b] : [b, a];
        if (!(c.cool.hiss > 0)) {
          c.cool.hiss = 25; c.state = c.rec.look.kind === 'cat' ? 'hiss' : 'bark'; c.stateT = 1.6; c.yaw = Math.atan2(o.pos.x - c.pos.x, o.pos.z - c.pos.z); c.rec.look.kind === 'cat' ? this.hiss() : this.voice('dog', c.pos, 0.5, true);
          o.goal = { x: o.pos.x + (o.pos.x - c.pos.x) * 2, z: o.pos.z + (o.pos.z - c.pos.z) * 2, then: 'sit', hold: 2 };
          if (!this.data.hissed) { this.data.hissed = true; const q = this.leaderOf(c); q && g.toast(q, `${c.rec.name} isn't sure about ${o.rec.name} yet. Give them time – they'll get used to each other.`); }
        }
      } else if (v > 0.3 && d < 6 && free(a) && free(b) && Math.random() < 0.04) {
        const roll = Math.random();
        if (roll < 0.5) { a.goal = { x: b.pos.x, z: b.pos.z, state: 'walk', spd: 4.5, then: 'happy', hold: 1.2 }; b.goal = { x: b.pos.x + (b.pos.x - a.pos.x) * 3 + 1, z: b.pos.z + (b.pos.z - a.pos.z) * 3, state: 'walk', spd: 4.8, then: 'happy', hold: 1.2 }; b.zoom = 2; }
        else if (roll < 0.8 || v <= 0.6) { a.goal = { x: b.pos.x, z: b.pos.z, state: 'walk', then: 'boop', hold: 1.5 }; b.state = 'sit'; b.stateT = 2; b.yaw = Math.atan2(a.pos.x - b.pos.x, a.pos.z - b.pos.z); }
        else { const c = a.rec.look.kind === 'cat' ? a : b, o = c === a ? b : a; c.goal = { x: o.pos.x, z: o.pos.z, then: 'groom', hold: 3 }; o.state = 'lie'; o.stateT = 4; }
        this.data.rel[k] = clamp(this.data.rel[k] + 0.03, -1, 1);
      }
    }
    if (!tick) return;
    // pets and wild companions: a sniff hello
    const W = g.wildlife;
    if (W && W.companions) for (const c of Object.values(W.companions)) {
      if (!c) continue;
      for (const p of this.list) {
        if (p.loc !== c.loc || !free(p) || p.cool.wild > 0) continue;
        if (Math.hypot(c.pos.x - p.pos.x, c.pos.z - p.pos.z) < 7) { p.cool.wild = 40; p.goal = { x: c.pos.x + 0.6, z: c.pos.z + 0.6, state: 'sniff', then: 'happy', hold: 1.5 }; c.happyT = 1.5; p.rec.wildPals = p.rec.wildPals || {}; p.rec.wildPals[c.sid] = (p.rec.wildPals[c.sid] || 0) + 1; }
      }
    }
    // residents and travellers
    for (const p of this.list) if (p.loc === 'world' && p.view.root.visible && !p.task && !p.loot) this.residents(p);
  }
  residents(p) {
    const g = this.game, r = p.rec, kind = r.look.kind, W = this.weights(r), day = g.state.day;
    for (const n of g.npcs.list) {
      if (!n.visible || n.loc !== 'world' || n.talkingTo) continue;
      const d = Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z), fond = fondOf(n.id), likes = fond === kind || fond === 'both', fav = (r.friends[n.id] || 0) >= 3;
      // a favourite is spotted from afar and greeted at a run
      if (fav && d < 16 && d > 3 && !p.goal && r.mode !== 'stay' && !(p.cool['run' + n.id] > 0)) { p.cool['run' + n.id] = 90; p.goal = { x: n.pos.x, z: n.pos.z, state: 'walk', spd: 5, then: 'happy', hold: 2 }; continue; }
      if (d > (W.social > 1 ? 4 : 2.6)) continue;
      const k = 'pg' + n.id; if (r.daily[k] === day) continue; r.daily[k] = day; if (r.daily.day !== day) r.daily.day = day;
      if (this.has(r, 'timid') && (r.friends[n.id] || 0) < 2) { const o = this.leaderOf(p); p.goal = { x: o.pos.x - Math.sin(o.yaw), z: o.pos.z - Math.cos(o.yaw), then: 'sit', hold: 2 }; r.friends[n.id] = (r.friends[n.id] || 0) + 0.5; continue; }
      n.anim.play(likes ? 'interact' : 'nod', 1.3); n.ch.face.expression = likes ? 'happy' : 'neutral'; n.exprT = 1.8; n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z);
      const treats = likes && TREATERS.has(n.id) && r.needs.food < 0.8;
      if (likes) { r.friends[n.id] = (r.friends[n.id] || 0) + 1; r.needs.love = Math.min(1, r.needs.love + 0.1); p.state = 'happy'; p.stateT = 1.8; p.goal = null; p.yaw = Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z); }
      if (treats) { r.needs.food = Math.min(1, r.needs.food + 0.2); p.state = 'eat'; p.stateT = 2; }
      const who = n.def.name.replace(/".*" /, '').split(' ')[0];
      const line = likes ? (fav ? `There's my favourite! Hello, ${r.name}!` : pick(Math.random, LINES[kind])) + (treats ? ' Here – I saved you a crust.' : '') : pick(Math.random, LINES.meh);
      for (const q of g.players) if (q && q.loc === 'world' && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 9) g.toast(q, `${who}: "${line}"`);
      this.voice(kind, p.pos, 0.5 * W.vocal);
      return;
    }
    // travellers: social pets go and say hello, timid ones keep close to you
    const T = g.travellers; if (!T) return;
    for (const t of T.list) {
      if (!t.active || !t.ch) continue;
      const d = Math.hypot(t.pos.x - p.pos.x, t.pos.z - p.pos.z); if (d > 6 || t['pet' + r.id] === day) continue; t['pet' + r.id] = day;
      if (this.has(r, 'timid')) { const o = this.leaderOf(p); p.goal = { x: o.pos.x - Math.sin(o.yaw), z: o.pos.z - Math.cos(o.yaw), then: 'sit', hold: 2 }; }
      else if (W.social >= 1 && r.mode !== 'stay') { p.goal = { x: t.pos.x, z: t.pos.z, state: 'walk', then: 'happy', hold: 1.5 }; t.anim && t.anim.play('wave', 1.2); }
      return;
    }
  }
  /** Comfort: pets with a bed of their own. */
  comfortBonus() { return this.data.owned.length && this.game.homeDecor && this.game.homeDecor.has('petBed') ? 1 : 0; }
}
