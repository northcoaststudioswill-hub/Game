// Residents' own pets. A handful of residents have a dog or cat that trots along beside them around town, waits on
// the doorstep when they're indoors, sniffs noses with your pets, and enters the Pet Show. When a resident asks for
// help finding a lost pet, it's this one that has wandered off – and it's missing from their side until you bring it
// home.
import * as THREE from 'three';
import { createPet, petLook } from '../gen/pet.js';
import { firstName } from '../core/names.js';

/** owner → [name, kind, breed, seed]. The first three are the Pet Show regulars. */
export const RESIDENT_PETS = {
  bettina: ['Bun', 'dog', 'corgi', 301],
  hollis: ['Sir Whiskers', 'cat', 'tuxedo', 302],
  kit: ['Sprocket', 'dog', 'beagle', 303],
  agnes: ['Marmalade', 'cat', 'tabby', 304],
  rosalind: ['Skipper', 'dog', 'retriever', 305],
  juno: ['Bramble', 'dog', 'mutt', 306],
  marlo: ['Pudding', 'cat', 'maineCoon', 307],
};

export class NpcPets {
  constructor(game) {
    this.game = game; this.list = [];
    for (const [owner, [name, kind, breed, seed]] of Object.entries(RESIDENT_PETS)) {
      const view = createPet(petLook(kind, seed, breed)); view.root.visible = false; game.scene.add(view.root);
      const q = { owner, name, kind, breed, seed, view, pos: new THREE.Vector3(), yaw: 0, speed: 0, state: 'idle', stateT: 0, placed: false, meetT: 0, side: Math.random() < 0.5 ? -1 : 1 };
      this.list.push(q);
      game.interactions.add({ id: 'rpet_' + owner, pos: () => (q.view.root.visible ? { x: q.pos.x, y: q.pos.y, z: q.pos.z } : null), r: 1.7, prio: 0.3,
        label: () => (q.view.root.visible && !this.lost(q) && !(q.life && q.life.kind === 'pinch') ? `🐾 Say hello to ${name}` : null),
        act: (p) => { q.state = kind === 'cat' ? 'nuzzle' : 'jumpup'; q.stateT = 1.6; game.pets && game.pets.voice(kind, q.pos, 0.9); game.toast(p, `🐾 ${name} – ${this.ownerName(q)}'s ${kind}. ${kind === 'cat' ? 'Purring.' : 'Tail going like mad.'}`); if (game.npcs) game.npcs.befriend(owner, p.slot, 0.05); p.anim.play('interact', 0.8); if (game.petLife) game.petLife.jealous(p); } });
    }
  }
  of(owner) { return this.list.find((q) => q.owner === owner); }
  ownerName(q) { return firstName(q.owner); }
  lost(q) { const A = this.game.asks; return !!(A && A.open().some((a) => a.kind === 'lost' && a.npc === q.owner)); }
  update(dt) {
    const g = this.game, W = g.world, players = g.players.filter((p) => p && p.loc === 'world');
    for (const q of this.list) {
      const n = g.npcs.byId[q.owner]; if (!n) continue;
      const near = players.reduce((m, p) => Math.min(m, Math.hypot(p.pos.x - q.pos.x, p.pos.z - q.pos.z)), 1e9);
      if (this.lost(q)) { q.view.root.visible = false; q.placed = false; continue; }
      const B = g.park && g.park.band; if (B && B.show && ['bettina', 'hollis', 'kit'].includes(q.owner)) { q.view.root.visible = false; q.placed = false; continue; } // on stage at the Pet Show
      // where should it be? beside its person when they're out; on the doorstep when they're indoors
      let goal = null, out = n.visible && n.loc === 'world' && !n.away;
      if (out) { const s = Math.sin(n.yaw), c = Math.cos(n.yaw); goal = { x: n.pos.x - s * 0.9 + c * 0.9 * q.side, z: n.pos.z - c * 0.9 - s * 0.9 * q.side }; }
      else { const b = W.buildings[n.def.home]; if (b) { const ox = b.door.x - b.def.x, oz = b.door.z - b.def.z, l = Math.hypot(ox, oz) || 1; goal = { x: b.door.x + ox / l * 1.6 + oz / l * 1.2 * q.side, z: b.door.z + oz / l * 1.6 - ox / l * 1.2 * q.side }; } }
      if (!goal) { q.view.root.visible = false; continue; }
      const pl = q.placed && near < 60 && g.petLife ? g.petLife.plan(q, dt) : null; if (pl) goal = pl; else if (near >= 60 && q.life) { if (g.petLife) g.petLife.drop(q); } // off on business of its own
      const gd = Math.hypot(goal.x - q.pos.x, goal.z - q.pos.z);
      // nobody watching (or it got left far behind): just be there
      if (!pl && !q.life && q.placed && gd > 5 && near < 45 && gd < 60) q.home = true; else if (gd < 3) q.home = false; // trotting back to its person, however far it went
      if (!q.placed || (!pl && !q.home && gd > 22) || (!pl && !q.home && gd > 14 && (near > 40 || n.lod > 0)) || near > 90) { q.pos.set(goal.x, W.height(goal.x, goal.z), goal.z); q.placed = true; }
      const show = near < 70 && (out || (g.state.hour > 7 && g.state.hour < 21));
      q.view.root.visible = show; if (!show) continue;
      let moving = false;
      if (pl) { if (gd > pl.stop && g.pets) moving = g.pets.walk(q, goal, pl.spd, dt, 'world', pl.stop); if (!moving && !(q.stateT > 0 && (q.state === 'jumpup' || q.state === 'nuzzle'))) { q.state = pl.idle || 'sit'; q.stateT = 0.5; } }
      else if (gd > (out ? 1.3 : 0.6) && g.pets) moving = g.pets.walk(q, goal, out ? Math.min(5, Math.max(1.6, (n.speed || 1) * 1.25 + gd * 0.4)) : 1.4, dt, 'world', out ? 1.1 : 0.4);
      q.stateT -= dt;
      if (!moving && q.stateT < 0) { q.state = out ? (q.kind === 'cat' ? 'sit' : Math.random() < 0.5 ? 'sit' : 'sniff') : (q.kind === 'cat' ? (Math.random() < 0.5 ? 'loaf' : 'groom') : (Math.random() < 0.6 ? 'lie' : 'sit')); q.stateT = 3 + Math.random() * 4; }
      if (!pl && !moving && out && n.speed < 0.2) q.yaw += Math.atan2(Math.sin(n.yaw - q.yaw), Math.cos(n.yaw - q.yaw)) * Math.min(1, dt * 2);
      // meet your pets
      q.meetT -= dt;
      if (q.meetT < 0 && g.pets) for (const o of g.pets.list) {
        if (o.loc !== 'world' || Math.hypot(o.pos.x - q.pos.x, o.pos.z - q.pos.z) > 2.6) continue;
        q.meetT = 45; q.state = 'sniff'; q.stateT = 2.2; o.state = o.rec.look.kind === q.kind ? 'sniff' : (o.rec.look.kind === 'cat' ? 'hiss' : 'happy'); o.stateT = 1.8;
        g.pets.voice(q.kind, q.pos, 0.6); if (g.chronicle && Math.random() < 0.3) g.chronicle.note('🐾', `${o.rec.name} and ${q.name} (${this.ownerName(q)}'s ${q.kind}) sniffed noses.`, true);
        break;
      }
      q.pos.y = W.height(q.pos.x, q.pos.z);
      q.view.update(dt, { speed: moving ? q.speed : 0, state: moving ? (pl && pl.state) || (q.speed > 3.6 ? 'zoom' : 'walk') : q.state, look: 0 });
      q.view.root.position.copy(q.pos); q.view.root.rotation.y = q.yaw;
    }
  }
}
