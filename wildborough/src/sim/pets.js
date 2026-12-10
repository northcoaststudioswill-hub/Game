// Pets: a stray cat and a stray dog turn up around Brightwater House. Say hello each day and offer treats
// (fish for the cat; buns, chestnuts or fish for the dog) until they trust you, then bring them home and
// name them. A pet follows whoever adopted it, comes indoors with you, waits outside shops, naps in a pet
// bed at night, and has its own habits: dogs dig things up and bark at wildlife, cats groom, wander off on
// their own business and leave you little gifts. Residents stop to say hello to them. Up to two pets.
import * as THREE from 'three';
import { createPet, petLook } from '../gen/pet.js';
import { ITEMS } from '../data/items.js';
import { damp, dampAngle, clamp, pick } from '../core/util.js';

const NAMES = {
  dog: ['Biscuit', 'Pepper', 'Bramble', 'Juniper', 'Rusty', 'Waffle', 'Tuppence', 'Bosun', 'Marmalade', 'Clover', 'Captain', 'Noodle', 'Sprocket', 'Maple'],
  cat: ['Mochi', 'Thimble', 'Sardine', 'Inkwell', 'Pickle', 'Saffron', 'Button', 'Wisp', 'Cinder', 'Fig', 'Pudding', 'Velvet', 'Ziggy', 'Tansy'],
};
const DIG_FINDS = ['seashell', 'mushroom', 'chestnut', 'herb', 'seaglass', 'brass', 'pearl'];
const CAT_GIFTS = ['feather', 'seashell', 'wildflower', 'blossom', 'seaglass', 'mushroom'];
const HELLO = ['Well, who\'s this then?', 'Oh! Hello, little one.', 'Does it know any tricks?', 'What a handsome animal.', 'Ah, the famous Brightwater pet!', 'Somebody\'s well looked after.'];
const TRUST = 5;

const treatFor = (kind, inv) => {
  const ok = (k) => ITEMS[k] && (ITEMS[k].icon[0] === 'fish' || (kind === 'dog' && (k === 'pastry' || k === 'chestnut')));
  return Object.keys(inv).find((k) => inv[k] > 0 && ok(k));
};

export class Pets {
  constructor(game) {
    this.game = game; this.list = []; this.strays = {};
  }
  get data() { const st = this.game.state; return st.pets || (st.pets = { owned: [], strays: { cat: { trust: 0, day: -1 }, dog: { trust: 0, day: -1 } }, next: 1 }); }
  /** Where the strays hang about: around the porch and the garden of Brightwater House. */
  strayHome(kind) {
    const b = this.game.world.buildings.home, f = b.doorFace, c = Math.cos(f), s = Math.sin(f);
    const [fw, side] = kind === 'cat' ? [3.2, 3.5] : [5.5, -4.5];
    return { x: b.door.x + Math.sin(f) * fw + c * side, z: b.door.z + Math.cos(f) * fw - s * side };
  }
  load() {
    for (const p of this.list) this.despawn(p);
    for (const k of Object.keys(this.strays)) this.removeStray(k);
    this.list = [];
    for (const rec of this.data.owned) this.spawn(rec);
  }
  make(look) { const pet = createPet(look); this.game.scene.add(pet.root); return pet; }
  spawn(rec) {
    const g = this.game, o = g.players[rec.owner] || g.players[0];
    const p = { rec, view: this.make(rec.look), pos: new THREE.Vector3(), yaw: 0, speed: 0, loc: 'world', state: 'idle', stateT: 0, actT: 0, goal: null, busy: 0, gone: 0 };
    const start = o ? o.pos : this.strayHome(rec.look.kind);
    p.loc = o && (o.loc === 'world' || o.loc === 'home') ? o.loc : 'world';
    p.pos.set(start.x + 1, o ? o.pos.y : 0, start.z + 1);
    g.interactions.add({ id: 'pet_' + rec.id, pos: () => (p.gone > 0 ? null : { x: p.pos.x, y: p.pos.y, z: p.pos.z }), r: 1.8, prio: 0.6, get loc() { return p.loc; },
      label: (q) => this.label(p, q), act: (q) => this.pat(p, q) });
    this.list.push(p);
    return p;
  }
  despawn(p) { p.view.root.parent && p.view.root.parent.remove(p.view.root); this.game.interactions.remove('pet_' + p.rec.id); }
  owner(p) { return this.game.players[p.rec.owner] || this.game.players.find(Boolean); }
  label(p, q) {
    const r = p.rec, bowl = this.bowlReady(q, p);
    return bowl ? `Give ${r.name} a treat` : `Pet ${r.name}`;
  }
  bowlReady(q, p) { return treatFor(p.rec.look.kind, q.rec.inv) && p.rec.treatDay !== this.game.state.day; }

  // ------------------------------------------------------------ strays and adoption
  ensureStray(kind) {
    const g = this.game, d = this.data, h = g.state.hour;
    const want = d.owned.length < 2 && !d.owned.some((r) => r.look.kind === kind) && h >= 7 && h < 20 && g.state.day >= 1;
    if (want && !this.strays[kind]) {
      const look = d.strays[kind].look || (d.strays[kind].look = petLook(kind, 1000 + g.state.day * 17 + (kind === 'cat' ? 5 : 0)));
      const at = this.strayHome(kind);
      const s = { kind, view: this.make(look), pos: new THREE.Vector3(at.x, g.world.height(at.x, at.z), at.z), home: at, yaw: Math.random() * 6, speed: 0, state: 'idle', stateT: 0, goal: null, shy: 0 };
      g.interactions.add({ id: 'stray_' + kind, pos: () => ({ x: s.pos.x, y: s.pos.y, z: s.pos.z }), r: 2.2, prio: 0.6, label: (q) => this.strayLabel(kind, q), act: (q) => this.strayAct(kind, q) });
      this.strays[kind] = s;
    } else if (!want && this.strays[kind]) this.removeStray(kind);
  }
  removeStray(kind) { const s = this.strays[kind]; if (!s) return; s.view.root.parent && s.view.root.parent.remove(s.view.root); this.game.interactions.remove('stray_' + kind); delete this.strays[kind]; }
  strayLabel(kind, q) {
    const st = this.data.strays[kind], what = kind === 'cat' ? 'stray cat' : 'stray dog';
    if (st.trust >= TRUST) return `Take the ${what} home`;
    if (treatFor(kind, q.rec.inv) && st.treatDay !== this.game.state.day) return `Offer the ${what} a treat`;
    return st.day === this.game.state.day ? `The ${what} watches you` : `Say hello to the ${what}`;
  }
  strayAct(kind, q) {
    const g = this.game, d = this.data, st = d.strays[kind], s = this.strays[kind], day = g.state.day;
    const what = kind === 'cat' ? 'cat' : 'dog';
    if (st.trust >= TRUST) return this.adopt(kind, q);
    const treat = treatFor(kind, q.rec.inv);
    if (treat && st.treatDay !== day) {
      q.give(treat, -1); st.treatDay = day; st.trust = Math.min(TRUST, st.trust + 2);
      s.state = 'eat'; s.stateT = 2.5; q.anim.play('interact', 0.6);
      g.toast(q, `The ${what} gobbles the ${ITEMS[treat].name.toLowerCase()}. ${this.trustLine(st.trust, what)}`); g.audio.sfx('pickup');
    } else if (st.day !== day) {
      st.day = day; st.trust = Math.min(TRUST, st.trust + 1);
      s.state = 'happy'; s.stateT = 2; q.anim.play('wave', 1);
      g.toast(q, `You crouch and hold out a hand. ${this.trustLine(st.trust, what)}`);
      this.voice(kind, s.pos, 0.7);
    } else { s.state = 'sit'; s.stateT = 2; g.toast(q, `The ${what} has had enough fuss for today. Come back tomorrow${treat ? '' : ' – maybe with a treat'}.`); }
    if (st.trust >= TRUST) g.banner(q, kind === 'cat' ? '🐈 The cat trusts you' : '🐕 The dog trusts you', 'It follows you to the door. Take it home?');
  }
  trustLine(t, what) {
    return t >= TRUST ? `The ${what} leans against your legs.` : t >= 3 ? `The ${what} lets you scratch behind its ears.` : t >= 2 ? `The ${what} sniffs your fingers.` : `The ${what} keeps its distance, but doesn't run.`;
  }
  adopt(kind, q) {
    const g = this.game, d = this.data, look = d.strays[kind].look;
    const taken = new Set(d.owned.map((r) => r.name));
    const names = NAMES[kind].filter((n) => !taken.has(n)).sort(() => Math.random() - 0.5).slice(0, 6);
    const opts = names.map((n) => ({ label: n, fn: () => { g.dialogue.close(q); this.finishAdopt(kind, q, n, look); } }));
    opts.push({ label: 'Not yet', fn: () => g.dialogue.close(q) });
    q.dialog = { kind: 'shop', title: kind === 'cat' ? '🐈 A new friend' : '🐕 A new friend', sub: 'Brightwater House', text: `The ${kind} wants to come home with you. What will you call ${kind === 'cat' ? 'her' : 'him'}?`, sel: 0, options: opts };
  }
  finishAdopt(kind, q, name, look) {
    const g = this.game, d = this.data;
    if (d.owned.some((r) => r.look.kind === kind)) return;
    const rec = { id: d.next++, name, look, owner: q.slot, hearts: 3, day: g.state.day, since: g.state.day };
    d.owned.push(rec);
    const s = this.strays[kind]; const at = s ? s.pos.clone() : null;
    this.removeStray(kind);
    d.strays[kind] = { trust: 0, day: -1 };
    const p = this.spawn(rec); if (at) p.pos.copy(at);
    p.state = 'happy'; p.stateT = 3;
    this.voice(kind, p.pos, 1);
    g.banner(q, `${kind === 'cat' ? '🐈' : '🐕'} Welcome home, ${name}!`, `${name} will follow you about. Pet ${kind === 'cat' ? 'her' : 'him'} every day; a pet bed and bowls at home make ${kind === 'cat' ? 'her' : 'him'} happiest.`);
    g.npcs && g.npcs.rememberAll && g.npcs.rememberAll(`${q.name} adopted a ${kind} called ${name}`);
    g.bus.emit('petAdopted', { p: q, kind, name });
  }

  // ------------------------------------------------------------ owned pets
  pat(p, q) {
    const g = this.game, r = p.rec, day = g.state.day, he = r.look.kind === 'cat' ? 'she' : 'he';
    const treat = treatFor(r.look.kind, q.rec.inv);
    if (treat && r.treatDay !== day) {
      q.give(treat, -1); r.treatDay = day; r.hearts = Math.min(10, r.hearts + 1);
      p.state = 'eat'; p.stateT = 2.2; g.toast(q, `${r.name} crunches the ${ITEMS[treat].name.toLowerCase()} happily. ${'♥'.repeat(Math.ceil(r.hearts / 2))}`);
    } else {
      if (r.patDay !== day) { r.patDay = day; r.hearts = Math.min(10, r.hearts + 1); }
      p.state = r.look.kind === 'dog' ? 'happy' : 'sit'; p.stateT = 2.4;
      g.toast(q, r.look.kind === 'dog' ? `${r.name} wags so hard ${he} nearly falls over. ♥` : `${r.name} purrs and headbutts your hand. ♥`);
    }
    q.anim.play('interact', 0.6); this.voice(r.look.kind, p.pos, 0.6, true);
    g.audio.sfx('pickup', p.pos);
  }
  /** A little porcelain voice: a two-note woof or a rising mew (purr when content). */
  voice(kind, pos, vol = 1, soft) {
    const A = this.game.audio; if (!A.ctx) return;
    let k = 1; for (const q of this.game.players) if (q) k = Math.min(k, Math.max(0, Math.hypot(q.pos.x - pos.x, q.pos.z - pos.z) / 30)); const v = (1 - k) * vol;
    if (v <= 0.02) return;
    if (kind === 'dog') { A.tone(260, 0.09, { type: 'square', vol: 0.05 * v, slide: 0.7 }); if (!soft) A.tone(240, 0.1, { type: 'square', vol: 0.05 * v, slide: 0.65, delay: 0.16 }); }
    else if (soft) A.tone(70, 0.6, { type: 'sawtooth', vol: 0.025 * v });
    else A.tone(620, 0.35, { type: 'triangle', vol: 0.05 * v, slide: 1.4 });
  }
  bedSpot() { const H = this.game.homeDecor; const b = H && (H.firstOf('petBed') || H.firstOf('rug')); return b; }
  update(dt) {
    const g = this.game; if (!g.started) return;
    this.ensureStray('cat'); this.ensureStray('dog');
    for (const s of Object.values(this.strays)) this.updateStray(s, dt);
    for (const p of this.list) this.updatePet(p, dt);
    // two pets who meet with nothing better to do have a little chase
    if (this.list.length === 2) {
      const [a, b] = this.list;
      if (a.loc === b.loc && a.state === 'idle' && b.state === 'idle' && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 5 && Math.random() < dt * 0.06) { a.play = b; a.playT = 5; b.play = a; b.playT = 5; }
    }
  }
  updateStray(s, dt) {
    const g = this.game, H = g.world.height;
    let near = Infinity, nearP = null; for (const q of g.players) if (q && q.loc === 'world') { const d = Math.hypot(q.pos.x - s.pos.x, q.pos.z - s.pos.z); if (d < near) { near = d; nearP = q; } }
    s.view.root.visible = near < 90;
    if (near > 90) return;
    const st = this.data.strays[s.kind];
    s.stateT -= dt;
    let moving = false;
    // wary at first: backs off from a stranger who runs at it; trusting strays trot up instead
    if (nearP && near < 2.2 && st.trust < 2 && nearP.speed > 4) { s.goal = { x: s.pos.x + (s.pos.x - nearP.pos.x) * 2, z: s.pos.z + (s.pos.z - nearP.pos.z) * 2 }; s.state = 'walk'; s.stateT = 1.5; }
    else if (nearP && near < 9 && near > 2.4 && st.trust >= 3 && s.stateT < 0) { s.goal = { x: nearP.pos.x, z: nearP.pos.z }; s.state = 'walk'; s.stateT = 1; }
    if (s.stateT < 0 && !s.goal) {
      const r = Math.random();
      if (r < 0.4) { const a = Math.random() * 6.28, rr = Math.random() * 3; s.goal = { x: s.home.x + Math.cos(a) * rr, z: s.home.z + Math.sin(a) * rr }; s.state = 'walk'; }
      else { s.state = pick(Math.random, s.kind === 'cat' ? ['sit', 'groom', 'lie', 'idle'] : ['sit', 'lie', 'idle', 'dig']); s.stateT = 3 + Math.random() * 5; }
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
    const dx = goal.x - a.pos.x, dz = goal.z - a.pos.z, dist = Math.hypot(dx, dz);
    if (dist < stop) { a.speed = damp(a.speed, 0, 10, dt); return false; }
    a.speed = damp(a.speed, speed, 5, dt);
    a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz) + (a.stuck > 0.8 ? 1.3 : 0), 8, dt);
    const ox = a.pos.x, oz = a.pos.z;
    a.pos.x += Math.sin(a.yaw) * a.speed * dt; a.pos.z += Math.cos(a.yaw) * a.speed * dt;
    this.game.world.col.resolve(a.pos, 0.22, a.pos.y, 0.6, loc);
    const prog = Math.hypot(a.pos.x - ox, a.pos.z - oz) / Math.max(dt, 1e-4);
    a.stuck = prog < a.speed * 0.3 ? (a.stuck || 0) + dt : Math.max(0, (a.stuck || 0) - dt * 2);
    return true;
  }
  updatePet(p, dt) {
    const g = this.game, o = this.owner(p), r = p.rec, cat = r.look.kind === 'cat', h = g.state.hour;
    if (!o) return;
    const night = h >= 21.5 || h < 6;
    p.stateT -= dt; p.actT -= dt;
    // follow its person indoors and out (it waits outside shops, caves and the workshop)
    const followable = o.loc === 'world' || o.loc === 'home';
    if (followable && o.loc !== p.loc) {
      p.lagT = (p.lagT || 0) + dt;
      if (p.lagT > 0.9) { p.loc = o.loc; const b = o.yaw + Math.PI; p.pos.set(o.pos.x + Math.sin(b) * 1.2, o.pos.y, o.pos.z + Math.cos(b) * 1.2); p.yaw = o.yaw; p.state = 'happy'; p.stateT = 1.2; p.goal = null; p.lagT = 0; }
    } else p.lagT = 0;
    const same = o.loc === p.loc;
    let d = same ? Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) : Infinity;
    // left far behind (a vehicle, a waypost, a glide): catches up while no one is looking
    if (same && d > 32 && p.loc === 'world') { const b = o.yaw + Math.PI; p.pos.set(o.pos.x + Math.sin(b) * 3, o.pos.y, o.pos.z + Math.cos(b) * 3); d = 3; }
    let vis = false; for (const q of g.players) if (q && q.loc === p.loc && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 90) vis = true;
    p.view.root.visible = vis;
    let moving = false, speed = cat ? 2.2 : 2.6;
    if (p.state === 'eat' && p.goal) { moving = this.walk(p, p.goal, speed, dt, p.loc, 0.45); if (!moving) { p.goal = null; p.stateT = 3; } }
    else if (p.state === 'eat' || p.state === 'dig' || (p.stateT > 0 && ['happy', 'groom', 'bark', 'beg'].includes(p.state))) { /* busy */ }
    else if (p.loc === 'home' && night && same) {
      // bedtime: curl up in the pet bed (or on a rug)
      const bed = this.bedSpot(); const room = g.interiors.get('home').origin;
      const spot = bed || { x: room.x - 3.8, z: room.z - 1.0 };
      if (this.walk(p, spot, 1.4, dt, 'home', 0.35)) { moving = true; p.state = 'walk'; } else { p.state = 'sleep'; }
    } else if (p.play && p.playT > 0 && p.play.loc === p.loc) {
      p.playT -= dt; const q = p.play, a = g.time * 2.2 + (p === this.list[0] ? 0 : Math.PI);
      moving = this.walk(p, { x: q.pos.x + Math.cos(a) * 1.6, z: q.pos.z + Math.sin(a) * 1.6 }, 3.2, dt, p.loc, 0.3); p.state = moving ? 'walk' : 'happy';
      if (p.playT <= 0) p.play = null;
    } else if (same) {
      const b = o.yaw + Math.PI + (r.id % 2 ? 0.7 : -0.7), want = { x: o.pos.x + Math.sin(b) * 1.5, z: o.pos.z + Math.cos(b) * 1.5 };
      const run = o.speed > 3;
      const tooFar = d > (cat ? 5.5 : 3.2) || (run && d > 2.2);
      if (p.goal || tooFar) {
        if (tooFar) p.goal = want;
        moving = this.walk(p, p.goal, Math.min(8.5, Math.max(speed, o.speed * 1.08 + (d > 6 ? 2 : 0))), dt, p.loc, 0.6);
        p.state = moving ? 'walk' : 'idle'; if (!moving) { p.goal = null; p.stateT = 1 + Math.random() * 2; }
      } else if (p.stateT < 0) {
        // idle habits
        const roll = Math.random(), day = g.state.day;
        if (!cat && p.loc === 'world' && r.digDay !== day && roll < 0.25 && !g.world.terrain.isRoad(p.pos.x, p.pos.z) && g.world.height(p.pos.x, p.pos.z) > 0.3) { p.state = 'dig'; p.stateT = 2.6; p.dig = true; }
        else if (cat && p.loc === 'world' && r.giftDay !== day && roll < 0.2) { p.state = 'walk'; p.gift = true; const a = Math.random() * 6.28; p.goal = { x: p.pos.x + Math.cos(a) * 9, z: p.pos.z + Math.sin(a) * 9 }; p.stateT = 4; }
        else { p.state = pick(Math.random, cat ? ['sit', 'groom', 'lie', 'idle', 'sit'] : ['sit', 'idle', 'lie', 'beg', 'sit']); p.stateT = 3 + Math.random() * 6; }
        if (!cat && p.loc === 'world' && Math.random() < 0.5) this.barkAtWildlife(p);
      }
      // the cat comes back with a find in its mouth
      if (p.gift && !p.goal && cat) { p.gift = false; r.giftDay = g.state.day; const item = pick(Math.random, CAT_GIFTS); o.give(item, 1); g.toast(o, `${r.name} drops a ${ITEMS[item] ? ITEMS[item].name.toLowerCase() : item} at your feet. A gift!`); this.voice('cat', p.pos, 0.6); p.state = 'sit'; p.stateT = 2.5; }
    } else { p.state = 'sit'; }
    // the dog's dig turns something up
    if (p.dig && p.stateT < 0.2) { p.dig = false; r.digDay = g.state.day; const item = pick(Math.random, DIG_FINDS); o.give(item, 1); g.toast(o, `${r.name} digs up ${ITEMS[item] ? ITEMS[item].name : item}! Good ${r.look.kind}.`); this.voice('dog', p.pos, 0.6); p.state = 'happy'; p.stateT = 1.5; }
    if (p.stateT < 0 && ['happy', 'eat', 'beg', 'bark'].includes(p.state)) p.state = 'idle';
    // height: the floor indoors, terrain or walkable tops outside
    p.pos.y = p.loc === 'world' ? Math.max(g.world.height(p.pos.x, p.pos.z), g.world.col.topAt(p.pos.x, p.pos.z, p.pos.y + 0.4, 'world')) : g.groundAt(p.pos.x, p.pos.z, p.pos.y + 0.4, p.loc);
    // looks at its person; residents nearby stop to say hello
    const look = same && d < 8 ? wrap(Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z) - p.yaw) : 0;
    if (p.loc === 'world' && vis) this.greetResidents(p, dt);
    p.view.update(dt, { speed: moving ? p.speed : 0, state: moving ? 'walk' : p.state, look });
    p.view.root.position.copy(p.pos); p.view.root.rotation.y = p.yaw;
  }
  barkAtWildlife(p) {
    const w = this.game.wildlife; if (!w || !w.list) return;
    for (const c of w.list) { const cp = c.pos; if (!cp || !c.visible || c.loc !== 'world') continue; if (Math.hypot(cp.x - p.pos.x, cp.z - p.pos.z) < 14) { p.yaw = Math.atan2(cp.x - p.pos.x, cp.z - p.pos.z); p.state = 'bark'; p.stateT = 1.6; this.voice('dog', p.pos, 0.8); return; } }
  }
  greetResidents(p, dt) {
    const g = this.game; p.greetT = (p.greetT || 0) - dt; if (p.greetT > 0) return; p.greetT = 1.5;
    for (const n of g.npcs.list) {
      if (!n.visible || n.loc !== 'world' || n.talkingTo || n.anim.action) continue;
      if (Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) > 3) continue;
      const k = 'pg' + n.id; if (p.rec[k] === g.state.day) continue; p.rec[k] = g.state.day;
      n.anim.play('wave', 1.3); n.ch.face.expression = 'happy'; n.exprT = 1.8;
      for (const q of g.players) if (q && q.loc === 'world' && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 9) g.toast(q, `${n.def.name.replace(/".*" /, '').split(' ')[0]}: "${pick(Math.random, HELLO).replace('Brightwater pet', p.rec.name)}"`);
      p.state = 'happy'; p.stateT = 1.5; this.voice(p.rec.look.kind, p.pos, 0.5);
      return;
    }
  }
  /** Comfort: a pet with a bed of its own. */
  comfortBonus() { return this.data.owned.length && this.game.homeDecor && this.game.homeDecor.has('petBed') ? 1 : 0; }
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
