// Dynamic world events: a travelling merchant, roadside breakdowns, plaza festivals and wildlife sightings.
// Each creates something physical in the world that either player can respond to.
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { createVehicle } from '../gen/vehicle.js';
import { createProp } from '../gen/props.js';
import { NPCS } from '../data/npcs.js';
import { SPECIES } from '../data/species.js';
import { ZONES } from '../world/layout.js';
import { ROAD_POINTS } from '../world/terrain.js';
import { M, glowM } from '../render/materials.js';
import { part, group, sphere, cyl } from '../gen/geo.js';
import { rng, pick, dist } from '../core/util.js';
import { firstName } from '../core/names.js';

const MERCHANT = { x: -20, z: 19 }; // on the grass, clear of the harbour road
export class WorldEvents {
  constructor(game) {
    this.game = game; this.breakdown = null; this.festival = null;
    // the merchant: a wandering trader with her own little cart
    const ch = createCharacter({ bodyType: 'slender', faceType: 'oval', skinTone: 'umber', hairStyle: 'long', hairColor: 'ink', outfit: 'merchant', primaryColor: 'plum', secondaryColor: 'mustard', accentColor: 'teal', accessory: ['scarf'], animationPersonality: 'sly', seed: 77 });
    this.merchant = { ch, anim: new Animator(ch), stall: createProp('stall', { color: 'plum' }) };
    this.merchant.stall.position.set(MERCHANT.x - 1.6, game.world.height(MERCHANT.x, MERCHANT.z), MERCHANT.z - 1.2); this.merchant.stall.rotation.y = 0.6;
    ch.root.position.set(MERCHANT.x, game.world.height(MERCHANT.x, MERCHANT.z), MERCHANT.z); ch.root.rotation.y = 0.6;
    game.interactions.add({ id: 'merchant', pos: () => (this.merchantHere() ? { x: MERCHANT.x, y: ch.root.position.y, z: MERCHANT.z } : null), r: 3, prio: 1, label: () => 'Trade with Wren the Wanderer', act: (p) => { this.merchant.anim.play('wave', 1.2); game.dialogue.shop(p, 'merchant', 'Wren the Wanderer', 'Odds and ends from far valleys. Alloy for your builds, moss for your garden.'); } });
    game.interactions.add({ id: 'breakdown', pos: () => (this.breakdown ? { x: this.breakdown.x, y: this.breakdown.y, z: this.breakdown.z } : null), r: 4, prio: 1,
      label: (p) => (p.rec.equipment.includes('wrench') ? `Repair ${this.breakdown.owner}'s car (Y with Wrench)` : `${this.breakdown.owner}'s car broke down – a wrench would help`), act: (p) => { if (p.rec.equipment.includes('wrench')) this.repair(p, true); else game.toast(p, 'Make a Brass Wrench at the workshop bench.'); } });
    game.bus.on('newDay', (d) => this.newDay(d));
  }
  get st() { return this.game.state; }
  merchantHere() { const h = this.st.hour; return this.st.day % 3 === 0 && h >= 8 && h < 19; }
  load() { this.ev = this.st.events || (this.st.events = { breakdownDay: 0, sightings: {} }); this.newDay(this.st.day, true); }
  newDay(day, quiet) {
    const g = this.game, r = rng(day * 977);
    // breakdown on a random road, most days
    if (this.breakdown) { g.scene.remove(this.breakdown.root); this.breakdown = null; }
    if (r() < 0.75 && day > 1) {
      const roads = ['main', 'harbor', 'coast', 'forest', 'meadow'];
      const pts = ROAD_POINTS[pick(r, roads)]; const i = 3 + Math.floor(r() * (pts.length - 6)); const [x, z] = pts[Math.max(1, i)]; const [x2, z2] = pts[Math.max(1, i) + 1] || pts[i - 1];
      const owner = pick(r, NPCS);
      const v = createVehicle({ type: r() < 0.5 ? 'car' : 'van', paint: pick(r, ['sky', 'blush', 'sage', 'butter']), trim: 'cream', accent: 'terracotta' });
      const yaw = Math.atan2(x2 - x, z2 - z), ox = Math.cos(yaw) * 3.2, oz = -Math.sin(yaw) * 3.2; // pulled over to the side
      const bx = x + ox, bz = z + oz, by = g.world.height(bx, bz);
      v.root.position.set(bx, by, bz); v.root.rotation.y = yaw; g.scene.add(v.root);
      const smoke = group(v.root, { p: [0, 1.2, 1.6] });
      for (let k = 0; k < 4; k++) part(smoke, sphere(0.3 + k * 0.08, 10, 8), M('porcelain', 'stone'), { p: [0, k * 0.4, 0], cast: false });
      const col = g.world.col.add({ type: 'box', x: bx, z: bz, hx: 1.0, hz: 2.0, rot: yaw, y0: by - 1, y1: by + 1.5 });
      this.breakdown = { root: v.root, smoke, x: bx, y: by, z: bz, owner: firstName(owner), npc: owner.id, col, reward: 60 + Math.round(r() * 40) };
      if (!quiet) g.toast(null, `📻 ${this.breakdown.owner}'s car broke down on the road. A wrench would help.`);
    }
    // wildlife sighting: bonus for observing a species today
    const sp = pick(r, Object.keys(SPECIES).filter((s) => s !== 'rustmite'));
    this.ev.sighting = { sid: sp, day, claimed: false };
    if (!quiet && day > 1) g.toast(null, `🔭 Sable says ${SPECIES[sp].name}s are especially active today – observe one for a bonus.`);
    // festival every 5th day in the evening
    this.ev.festivalDay = day % 5 === 0;
    if (!quiet && this.ev.festivalDay) g.toast(null, '🏮 Lantern Night at the plaza this evening!', 'big');
    if (!quiet && this.st.day % 3 === 0) g.toast(null, '🛒 Wren the Wanderer has set up near the plaza today.');
    g.bus.on && this.watchObserve();
  }
  watchObserve() {
    if (this.watching) return; this.watching = true;
    this.game.bus.on('observe', ({ p, c }) => {
      const s = this.ev.sighting; if (!s || s.claimed || s.day !== this.st.day || c.sid !== s.sid) return;
      s.claimed = true; this.game.addFunds(40, `Sighting bonus (${c.sp.name})`); this.game.npcs.befriend('sable', p.slot, 1);
    });
  }
  /** Called by the wrench (Y) and by the prompt. */
  repair(p, fromPrompt) {
    const b = this.breakdown, g = this.game;
    if (!b || p.loc !== 'world' || dist(p.pos.x, p.pos.z, b.x, b.z) > 4.5) return false;
    b.fix = (b.fix || 0) + 1; p.anim.play('tool', 0.8); g.audio.sfx('clank', p.pos);
    if (b.fix < 3) { g.toast(p, `Tightening… (${b.fix}/3)`); return true; }
    // off they go: a toot, and away down the road
    g.world.col.remove(b.col); this.breakdown = null; b.smoke.visible = false; b.leaving = 0; this.driveOff = b; const o = g.npcs.byId[b.npc];
    if (o && g.reactions && o.visible && dist(o.pos.x, o.pos.z, b.x, b.z) < 12) { g.reactions.say(o, pick(Math.random, ['You marvel! You absolute marvel!', 'It\'s purring! Listen to it!', 'I owe you a cake.']), 3.4); o.anim.play('celebrate', 1.8); o.ch.face.expression = 'laugh'; o.exprT = 3; }
    g.addFunds(b.reward, `${b.owner}'s thanks`); g.npcs.befriend(b.npc, p.slot, 2); if (g.memory) g.memory.add(b.npc, 'car', [p.slot]); g.npcs.remember(b.npc, `${p.name} fixed my car on the roadside`);
    p.rec.xp.steward += 4; g.state.stats.repairs = (g.state.stats.repairs || 0) + 1;
    g.share(p, `${p.name} repaired ${b.owner}'s car.`);
    if (g.state.businesses.repair && g.state.businesses.repair.open) g.state.businesses.repair.reputation += 3;
    return true;
  }
  update(dt) {
    const g = this.game, m = this.merchant;
    const here = this.merchantHere();
    if (here && !m.ch.root.parent) { g.scene.add(m.ch.root); g.scene.add(m.stall); }
    if (!here && m.ch.root.parent) { g.scene.remove(m.ch.root); g.scene.remove(m.stall); }
    if (here) {
      const near = g.players.some((p) => p && p.loc === 'world' && dist(p.pos.x, p.pos.z, MERCHANT.x, MERCHANT.z) < 40);
      if (near) { if (!m.anim.action && Math.random() < dt * 0.1) m.anim.play('gesture', 2); m.anim.update(dt, { state: 'loco', speed: 0, grounded: true }); }
    }
    if (this.breakdown) { const s = this.breakdown.smoke; s.children.forEach((c, i) => { c.position.y = ((g.time * 0.6 + i * 0.4) % 1.6); c.scale.setScalar(0.6 + c.position.y * 0.6); }); }
    if (this.driveOff) { const b = this.driveOff, y = b.root.rotation.y; b.leaving += dt; const v = Math.max(0, b.leaving - 1.6) * 2.4; if (b.leaving > 1.2 && !b.toot) { b.toot = true; if (g.roadLife && g.roadLife.horn) g.audio.sfx('chime', b.root.position); } b.root.position.x += Math.sin(y) * v * dt; b.root.position.z += Math.cos(y) * v * dt; b.root.position.y = g.world.height(b.root.position.x, b.root.position.z); if (b.leaving > 7) { g.scene.remove(b.root); this.driveOff = null; } }
    // Lantern Night: lanterns float over the plaza, residents gather, reputation rises if you attend
    const fest = this.ev && this.ev.festivalDay && this.st.hour >= 19 && this.st.hour < 23;
    if (fest && !this.festival) this.startFestival();
    if (!fest && this.festival) this.endFestival();
    if (this.festival) {
      for (const [i, l] of this.festival.lanterns.entries()) { l.position.y = l.userData.y + Math.sin(g.time * 0.8 + i) * 0.4; }
      for (const p of g.players) if (p && !this.festival.attended[p.slot] && p.loc === 'world' && dist(p.pos.x, p.pos.z, 6, 10) < 18) {
        this.festival.attended[p.slot] = true; this.st.reputation += 2; g.toast(p, 'Lantern Night! Residents are glad you came. (+Reputation)', 'big');
        g.npcs.rememberAll(`${p.name} came to Lantern Night`, (n) => n.visible && dist(n.pos.x, n.pos.z, 6, 10) < 25);
      }
    }
  }
  startFestival() {
    const g = this.game, root = group(g.scene), lanterns = [];
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2, r = 9 + (i % 3) * 3, x = 6 + Math.cos(a) * r, z = 10 + Math.sin(a) * r;
      const l = group(root, { p: [x, g.world.height(x, z) + 5 + (i % 4), z] }); l.userData.y = l.position.y;
      part(l, sphere(0.35, 12, 10), glowM(['ember', 'butter', 'coral'][i % 3], 'fest' + (i % 3)), { s: [1, 1.2, 1], cast: false });
      part(l, cyl(0.2, 0.2, 0.08, 10), M('brass'), { p: [0, -0.42, 0], cast: false });
      lanterns.push(l);
    }
    this.festival = { root, lanterns, attended: {} };
  }
  endFestival() { this.game.scene.remove(this.festival.root); this.festival = null; }
}
