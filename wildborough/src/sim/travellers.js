// Travellers: generated visitors passing through the valley by day. Each is a fresh figurine from the
// character generator (seeded by day and slot), so the town always has unfamiliar faces wandering
// between the plaza, the park, the shore and the shopfronts. They arrive and leave out of sight,
// stop to look at things, wave back, and have a word or two if you greet them.
import * as THREE from 'three';
import { createCharacter, BODY_TYPES, FACE_TYPES, HAIR_STYLES, PERSONALITIES } from '../gen/character.js';
import { Animator, QUIRKS } from '../anim/animator.js';
import { damp, dampAngle, rng, pick, fmtMoney } from '../core/util.js';
import { ITEMS } from '../data/items.js';

const SKINS = ['porcelain', 'bisque', 'almond', 'honeySkin', 'cocoa', 'umber'];
const HAIRC = ['ink', 'charcoal', 'clay', 'rust', 'honey', 'butter', 'bone', 'plum', 'slate', 'white', 'copper'];
const GLAZE = ['teal', 'terracotta', 'mustard', 'moss', 'midnight', 'coral', 'rust', 'sage', 'fern', 'pine', 'sky', 'lagoon', 'lilac', 'plum', 'rose', 'honey', 'clay', 'slate'];
const LIGHT = ['ivory', 'cream', 'bone', 'sand', 'butter', 'mint', 'white', 'stone'];
const OUTFITS = ['explorer', 'ranger', 'casual', 'merchant', 'scholar', 'casual', 'explorer'];
const HATS = [null, null, 'explorer', 'bucket', 'sunhat', 'beanie', 'cap', 'beret'];
const EXTRAS = ['scarf', 'satchel', 'binoculars', 'mapcase', 'glasses', 'goggles', 'bandana', 'flower', 'messenger', 'earrings', 'headband', 'pendant'];
const FIRST = ['Wren', 'Corin', 'Tamsin', 'Idris', 'Bram', 'Liesl', 'Odo', 'Perrin', 'Saffi', 'Hob', 'Neve', 'Ansel', 'Mira', 'Tobin', 'Esme', 'Lark', 'Fitz', 'Rowan', 'Petra', 'Quill'];
const FROM = ['Saltmarsh', 'the Copper Downs', 'Lantern Ferry', 'the high passes', 'Gullhaven', 'the Reedlands', 'Thimble Cross', 'the glass mills', 'Orchard Rise', 'the far coast'];
const WHY = [
  'Here for the views, mostly. And the café.', 'Mapping the old stone roads for the Guild.', 'Heard the Spires sing at night – had to hear it myself.',
  'Selling seed packets door to door. Tough crowd!', 'Walking the whole coast, one town a day.', 'Looking for a quiet place to sketch.',
  'My aunt grew up here. I wanted to see it.', 'Just passing through – though I might stay another night.', 'The fishing is meant to be wonderful off your pier.',
  'Chasing a rumour about glowing mushrooms.', 'I collect postcards. This valley needs more of them.', 'Delivering a parcel. To whom, I\'ve quite forgotten.',
];
const STOPS = ['plaza', 'park', 'commons', 'commons', 'beach', 'pier', 'cafe', 'bakery', 'market', 'inn', 'library', 'workshop', 'clinic', 'florist', 'boutique'];
// Some travellers want something: to be shown the way somewhere, or to buy a thing they can't find.
const GUIDE = { lighthouse: 'the lighthouse', pier: 'the pier', beach: 'the beach', inn: 'the Driftwood Inn', library: 'the library', cafe: 'the Teacup Café', bakery: 'the bakery', museum: 'the Archive', park: 'the park', diner: 'Tidewater Kitchen', commons: 'the commons', market: 'the market' };
const BUY = ['seashell', 'wildflower', 'mushroom', 'herb', 'berries', 'seaglass', 'feather', 'honey', 'pastry', 'tea', 'clover', 'blossom'];
const SPEED = { energetic: 1.7, bouncy: 1.65, bold: 1.5, calm: 1.3, shy: 1.25, sly: 1.4, elderly: 1.0 };

export function travellerLook(seed) {
  const r = rng(seed), pk = (a) => a[Math.floor(r() * a.length)];
  const extras = [];
  if (r() < 0.6) extras.push('backpack');
  for (let i = 0; i < 2; i++) if (r() < 0.45) { const e = pk(EXTRAS); if (!extras.includes(e)) extras.push(e); }
  const p = pk(GLAZE); let s = pk(LIGHT); if (r() < 0.35) s = pk(GLAZE);
  const look = {
    bodyType: pk(['slender', 'sturdy', 'petite', 'tall', 'round', 'slender', 'tall']), faceType: pk(Object.keys(FACE_TYPES)), skinTone: pk(SKINS),
    hairStyle: pk(HAIR_STYLES), hairColor: pk(HAIRC), outfit: pk(OUTFITS), primaryColor: p, secondaryColor: s, accentColor: pk(['mustard', 'brass', 'coral', 'teal', 'butter', 'rose', 'mint']),
    jointMaterial: pk(['brass', 'brass', 'copper', 'darkMetal']), accessory: extras, hat: pk(HATS), hatColor: pk(GLAZE), animationPersonality: pk(Object.keys(PERSONALITIES).filter((k) => k !== 'elderly' || r() < 0.5)),
    height: 0.93 + r() * 0.14, seed: seed * 13 + 7, freckles: r() < 0.25, lashes: r() < 0.4, eyeSize: 0.92 + r() * 0.18,
  };
  if (r() < 0.18) look.mustache = pk(['walrus', 'curled', 'thin']);
  if (r() < 0.14) look.beard = pk(['short', 'full', 'goatee']);
  if (!BODY_TYPES[look.bodyType]) look.bodyType = 'slender';
  return { look, name: pk(FIRST), from: pk(FROM), why: pk(WHY) };
}

export class Travellers {
  constructor(game, count = 5) {
    this.game = game; this.list = [];
    for (let i = 0; i < count; i++) {
      const t = { slot: i, ch: null, anim: null, pos: new THREE.Vector3(), yaw: 0, speed: 0, active: false, wait: 20 + i * 25, stops: [], dest: null, pause: 0, greetT: 0, day: -1, info: null };
      this.list.push(t);
      game.interactions.add({ id: 'traveller' + i, pos: () => (t.active && t.ch.root.visible ? { x: t.pos.x, y: t.pos.y, z: t.pos.z } : null), r: 2.3, prio: 0.45,
        label: () => (t.active ? (t.wish && !t.wish.done && !t.follow ? `💬 ${t.info.name} looks like they need a hand` : `Greet the traveller`) : null), act: (p) => this.greet(t, p) });
    }
  }
  places() {
    const pl = this.game.world.places, out = [];
    for (const k of STOPS) if (pl[k]) out.push({ x: pl[k].x, z: pl[k].z, k });
    return out;
  }
  farFromPlayers(x, z, d) { for (const p of this.game.players) if (p && p.loc === 'world' && Math.hypot(p.pos.x - x, p.pos.z - z) < d) return false; return true; }
  spawn(t) {
    const g = this.game, P = this.places(); if (P.length < 3) return;
    const starts = P.filter((q) => this.farFromPlayers(q.x, q.z, 38)); if (!starts.length) { t.wait = 15; return; }
    const seed = g.state.day * 97 + t.slot * 31 + Math.floor(Math.random() * 1000);
    t.info = travellerLook(seed); t.visitor = null; t.seed = seed;
    const vis = g.friends && g.friends.pickVisitor(this.list.filter((o) => o !== t && o.active && o.visitor).map((o) => o.visitor));
    if (vis) { t.info = { ...vis.info, name: vis.name }; t.visitor = vis.id; t.seed = vis.seed; }
    const taken = new Set(this.list.filter((o) => o !== t && o.active).map((o) => o.info.name));
    for (let k = FIRST.indexOf(t.info.name); !t.visitor && taken.has(t.info.name); k++) t.info.name = FIRST[(k + 1) % FIRST.length];
    if (t.ch) g.scene.remove(t.ch.root);
    t.ch = createCharacter({ ...t.info.look, name: t.info.name }); t.anim = new Animator(t.ch); g.scene.add(t.ch.root);
    const s = pick(Math.random, starts);
    t.pos.set(s.x + (Math.random() - 0.5) * 4, 0, s.z + (Math.random() - 0.5) * 4); t.pos.y = g.world.height(t.pos.x, t.pos.z);
    t.stops = []; const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) t.stops.push(pick(Math.random, P));
    t.wish = null; t.follow = null;
    if ((!t.visitor || t.visitor[0] === 'h') && Math.random() < (t.visitor ? 0.6 : 0.45)) {
      const pl = g.world.places, far = Object.keys(GUIDE).filter((k) => pl[k] && Math.hypot(pl[k].x - t.pos.x, pl[k].z - t.pos.z) > 45);
      const buy = BUY.filter((k) => ITEMS[k]);
      if (far.length && Math.random() < 0.55) { const k = pick(Math.random, far); t.wish = { kind: 'guide', k, name: GUIDE[k], x: pl[k].x, z: pl[k].z }; }
      else if (buy.length) { const k = pick(Math.random, buy); t.wish = { kind: 'buy', item: k, pay: Math.max(15, Math.round((ITEMS[k].value || 8) * 2.2)) }; }
    }
    t.dest = null; t.pause = 0; t.active = true; t.leaving = false; t.met = false; t.x0 = t.pos.x; t.z0 = t.pos.z; t.spd = t.spd0 = SPEED[t.info.look.animationPersonality] || 1.35;
  }
  despawn(t) { t.active = false; if (t.ch) { this.game.scene.remove(t.ch.root); t.ch = null; t.anim = null; } t.wait = (30 + Math.random() * 60) * (this.game.projects && this.game.projects.isBuilt('fountain') ? 0.5 : 1) * (this.game.standing ? this.game.standing.bustle() : 1); }
  greet(t, p) {
    const g = this.game, I = t.info;
    t.talk = p; t.pause = Math.max(t.pause, 4); t.anim.play('wave', 1.3); t.ch.face.expression = 'happy'; t.exprT = 2;
    const line = t.met ? `${I.name}: "${pick(Math.random, ['Lovely place you have here.', 'Which way to the café again?', 'I\'ll tell everyone back home about this valley.', 'Mind how you go!'])}"` : `${I.name}, from ${I.from}: "${I.why}"`;
    if (t.visitor && g.settlers && g.settlers.offer(t, p)) { t.met = true; return; }
    if (t.wish && !t.wish.done) { t.met = true; this.wishTalk(t, p, line); if (!t.counted && g.skills) { t.counted = true; g.skills.gain(p, 'explorer', 1); } return; }
    t.met = true; if (t.visitor && g.friends) { g.friends.visitorTalk(t, p); return; }
    g.toast(p, line); g.audio.sfx('tick');
    if (!t.counted && g.skills) { t.counted = true; g.skills.gain(p, 'explorer', 1); }
  }
  wishTalk(t, p, line) {
    const g = this.game, I = t.info, W = t.wish, close = () => g.dialogue.close(p);
    if (W.kind === 'guide') {
      if (t.follow === p) { p.dialog = { kind: 'shop', title: I.name, sub: 'Following you', sel: 0, text: `"Lead on – I'm right behind you."`, options: [{ label: 'This way!', fn: close }, { label: 'Sorry – I can\'t take you after all', fn: () => { t.follow = null; t.wish.done = true; close(); } }] }; return; }
      p.dialog = { kind: 'shop', title: I.name, sub: `From ${I.from}`, sel: 0, text: `${line.replace(/^[^:]*: /, '')} "I don't suppose you could show me the way to ${W.name}? I keep going round in circles."`,
        options: [{ label: `🧭 Follow me – it's this way`, fn: () => { t.follow = p; t.stops = []; t.leaving = false; t.dest = null; t.pause = 0; p.rec.pin = { x: W.x, z: W.z, name: W.name }; g.toast(p, `🧭 ${I.name} is following you to ${W.name}. Don't go too fast!`); close(); } },
          { label: 'Not right now', fn: close }] };
      return;
    }
    const have = p.rec.inv[W.item] || 0, nm = ITEMS[W.item].name;
    p.dialog = { kind: 'shop', title: I.name, sub: `From ${I.from}`, sel: 0, text: `${line.replace(/^[^:]*: /, '')} "You wouldn't have ${/^[aeiou]/i.test(nm) ? 'an' : 'a'} ${nm} on you? I'd pay ${fmtMoney(W.pay)} – I've been looking all morning."`,
      options: [{ label: have ? `Sell a ${nm} for ${fmtMoney(W.pay)}` : `(You don't have ${nm})`, disabled: !have, fn: () => { p.give(W.item, -1); g.addFunds(W.pay, `Sold to ${I.name}`); W.done = true; this.thanks(t, p, `${I.name} is delighted with the ${nm}.`); close(); } },
        { label: 'Sorry, no', fn: close }] };
  }
  thanks(t, p, msg) {
    const g = this.game; t.anim.play('celebrate', 1.4); t.ch.face.expression = 'happy'; t.exprT = 2.5; g.audio.sfx('coin');
    g.toast(p, `😊 ${msg}`); if (g.standing) g.standing.add(1); if (g.skills) g.skills.gain(p, 'explorer', 3);
    const H = g.state.helped || (g.state.helped = {}), h = H[t.seed] || (H[t.seed] = { name: t.info.name, from: t.info.from, n: 0, day: g.state.day });
    h.n++; h.day = g.state.day;
    if (h.n === 1 && !t.visitor) g.toast(p, `🧳 ${t.info.name} says they'll be back. (Travellers you help start visiting again.)`);
    if (t.visitor && g.friends) g.friends.gain(t.visitor, p.slot, 1);
    g.bus.emit('travellerHelped', { p, name: t.info.name, from: t.info.from });
    p.rec.journal.unshift({ day: g.state.day, text: `Helped ${t.info.name}, a traveller from ${t.info.from}.` });
  }
  update(dt) {
    const g = this.game, h = g.state.hour, H = g.world.height;
    const open = h >= 8 && h < 19 && !(g.weather && g.weather.now.rain > 0.6);
    for (const t of this.list) {
      if (!t.active) { t.wait -= dt; if (open && t.wait < 0) this.spawn(t); continue; }
      let near = Infinity, nearP = null;
      for (const p of g.players) if (p && p.loc === 'world') { const d = Math.hypot(p.pos.x - t.pos.x, p.pos.z - t.pos.z); if (d < near) { near = d; nearP = p; } }
      if (!open && !t.leaving) { t.leaving = true; t.stops = []; }
      t.ch.root.visible = near < 90;
      // finished wandering (or the day's over): slip away once no one is watching
      if ((t.leaving || (!t.stops.length && !t.dest && t.pause <= 0)) && near > 45) { this.despawn(t); continue; }
      if (near > 110) continue; // far away: frozen in place, not worth simulating
      let moving = false;
      if (t.talk) { const p = t.talk; if (Math.hypot(p.pos.x - t.pos.x, p.pos.z - t.pos.z) > 4) t.talk = null; else t.yaw = dampAngle(t.yaw, Math.atan2(p.pos.x - t.pos.x, p.pos.z - t.pos.z), 6, dt); }
      if (t.follow) {
        const p = t.follow, W = t.wish, dp = Math.hypot(p.pos.x - t.pos.x, p.pos.z - t.pos.z);
        if (Math.hypot(W.x - t.pos.x, W.z - t.pos.z) < 10) { t.follow = null; W.done = true; const tip = 20 + Math.round(Math.hypot(W.x - t.x0, W.z - t.z0) / 6); g.addFunds(tip, `A tip from ${t.info.name}`); this.thanks(t, p, `"${W.name[0].toUpperCase() + W.name.slice(1)}! Thank you!" ${t.info.name} pressed ${fmtMoney(tip)} into your hand.`); t.stops = [{ x: W.x, z: W.z }]; t.pause = 3; t.spd = t.spd0; if (p.rec.pin && p.rec.pin.name === W.name) p.rec.pin = null; }
        else if (p.loc !== 'world' || dp > 35) { t.follow = null; t.spd = t.spd0; g.toast(p, `${t.info.name} lost sight of you. Find them and greet them to try again.`); }
        else { t.dest = dp > 2.4 ? { x: p.pos.x - Math.sin(p.yaw) * 1.6, z: p.pos.z - Math.cos(p.yaw) * 1.6 } : null; t.spd = Math.min(5.2, Math.max(1.6, dp * 0.9)); t.pause = 0; t.leaving = false; t.stops = []; }
      }
      if (t.pause > 0 || (t.follow && !t.dest)) { t.pause -= dt; t.speed = damp(t.speed, 0, 8, dt); }
      else {
        if (!t.dest) {
          if (t.stops.length) { const s = t.stops.shift(); t.dest = { x: s.x + (Math.random() - 0.5) * 8, z: s.z + (Math.random() - 0.5) * 8 }; }
          else if (!t.leaving) { t.leaving = true; const P = this.places(); const s = P.reduce((a, b) => (Math.hypot(b.x - t.pos.x, b.z - t.pos.z) > Math.hypot(a.x - t.pos.x, a.z - t.pos.z) ? b : a)); t.dest = { x: s.x, z: s.z }; }
        }
        if (t.dest) {
          const dist = Math.hypot(t.dest.x - t.pos.x, t.dest.z - t.pos.z);
          t.navT = (t.navT || 0) - dt;
          if (t.navT < 0 || (t.detour && Math.hypot(t.detour.x - t.pos.x, t.detour.z - t.pos.z) < 0.9)) { t.navT = 0.7; t.detour = g.world.col.detour(t.pos.x, t.pos.z, t.dest.x, t.dest.z, 'world'); }
          const aim = t.detour || t.dest, dx = aim.x - t.pos.x, dz = aim.z - t.pos.z;
          if (dist > 0.7) {
            moving = true; t.speed = damp(t.speed, t.spd, 4, dt);
            t.yaw = dampAngle(t.yaw, Math.atan2(dx, dz) + (t.stuck > 1 ? 1.2 : 0), 5, dt);
            const ox = t.pos.x, oz = t.pos.z;
            t.pos.x += Math.sin(t.yaw) * t.speed * dt; t.pos.z += Math.cos(t.yaw) * t.speed * dt;
            g.world.col.resolve(t.pos, 0.35, t.pos.y, 1.7, 'world');
            for (const p of g.players) if (p && p.loc === 'world') { const ex = t.pos.x - p.pos.x, ez = t.pos.z - p.pos.z, ed = Math.hypot(ex, ez); if (ed < 0.75 && ed > 0.01) { t.pos.x += ex / ed * (0.75 - ed); t.pos.z += ez / ed * (0.75 - ed); } }
            const prog = Math.hypot(t.pos.x - ox, t.pos.z - oz) / Math.max(dt, 1e-4);
            t.stuck = prog < t.speed * 0.3 ? (t.stuck || 0) + dt : Math.max(0, (t.stuck || 0) - dt * 2);
            if (t.stuck > 4) { t.stuck = 0; t.dest = null; }
          } else {
            t.dest = null; t.speed = 0;
            // arrived somewhere: take it in for a bit, in their own way
            t.pause = 4 + Math.random() * 7; t.anim.play(pick(Math.random, QUIRKS), 2.4 + Math.random());
          }
        }
      }
      t.pos.y = Math.max(H(t.pos.x, t.pos.z), g.world.col.topAt(t.pos.x, t.pos.z, t.pos.y + 0.5, 'world'));
      // waves back at a waving player; nods at someone walking past
      t.greetT -= dt;
      if (nearP && near < 7 && t.greetT < 0 && !t.anim.action) {
        if (nearP.anim.action === 'wave') { t.anim.play('wave', 1.3); t.greetT = 6; t.ch.face.expression = 'happy'; t.exprT = 1.5; }
        else if (near < 3.5 && !moving) { t.anim.play('nod', 1.2); t.greetT = 30; }
      }
      if (t.exprT !== undefined && (t.exprT -= dt) < 0) { t.ch.face.expression = 'neutral'; t.exprT = undefined; }
      let lookAt = null;
      if (nearP && near < 6) { const a = Math.atan2(nearP.pos.x - t.pos.x, nearP.pos.z - t.pos.z) - t.yaw; const w = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(w) < 1.4) lookAt = [w, 0]; }
      if (near < 60) t.anim.update(dt, { state: 'loco', speed: moving ? t.speed : 0, grounded: true, lookAt, umbrella: false });
      t.ch.root.position.copy(t.pos); t.ch.root.rotation.y = t.yaw;
    }
  }
}
