// The simulation container. Owns the world state and advances it in fixed steps.
// It has no knowledge of rendering or input: views subscribe to `events` and read state.
import { WORLD, MAT, MAT_INFO, RES } from '../config.js';
import { RNG } from '../core/rng.js';
import { Emitter } from '../core/events.js';
import { dist3, dist2 } from '../core/util.js';
import { Field } from '../terrain/field.js';
import { generateWorld, findFloor, biomeAt, BIOMES } from '../terrain/worldgen.js';
import { NavGrid } from '../nav/navgrid.js';
import { createCreature, remember, capacity, gainXp, relation, setNextCreatureId, getNextCreatureId } from './creature.js';
import { randomGenome, makeName, rollTraits, blendGenome } from './genome.js';
import { makeDesignation, refreshDesignation, setNextDesId, getNextDesId } from './jobs.js';
import { makeStructure, updateStructure, STRUCT_DEFS, missingMaterial, materialsComplete, setNextStructId, getNextStructId } from './structures.js';
import { updateCollective, learn } from './collective.js';
import { updateAI, releaseTask } from './ai.js';
import { Storyteller } from './storyteller.js';
import { updateEnding } from './ending.js';
import { updateInitiative } from './initiative.js';
import { updateThreat, damageThreat, makeGnawer, setNextThreatId, getNextThreatId } from './threats.js';

export const SAVE_VERSION = 1;

export class Sim {
  constructor({ seed = 1234, storyteller = 'deep', colonyName = 'The First Chorus' } = {}) {
    this.seed = seed; this.colonyName = colonyName;
    this.W = WORLD.SX; this.H = WORLD.SY; this.D = WORLD.SZ;
    this.rng = new RNG(seed ^ 0x9e3779b9);
    this.events = new Emitter();
    this.time = 0; this.dt = 1 / 30; this.speed = 1; this.paused = false;
    this.creatures = []; this.items = []; this.structures = []; this.designations = []; this.flora = []; this.threats = [];
    this.pools = []; this.ghosts = []; this.deaths = []; this.chron = []; this.recentDigs = [];
    this.colonyKnowledge = []; this.flags = {};
    this.priorities = { dig: 3, haul: 3, build: 3, tend: 2, gather: 2, guard: 2, interpret: 2 };
    this.stats = { voxelsDug: 0, voxelsFilled: 0, births: 0, deaths: 0, decisions: 0, itemsMade: 0, nectarMade: 0 };
    this.insight = 0; this.tension = 0; this.alert = 0;
    this.collective = { links: [], members: 0, total: 0, sync: 0, groups: 0 };
    this.storyteller = new Storyteller(this, storyteller);
    this.nextItemId = 1; this.nextFloraId = 1;
    this.acc = 0; this.aiCursor = 0;
    this.signalT = 0;
  }

  // ------------------------------------------------------------ setup
  async init(onProgress = () => {}, save = null) {
    this.field = new Field();
    this.layout = await generateWorld(this.field, this.seed, (p) => onProgress(p * 0.75, 'Forming stone'));
    this.genMs = this.field.genMs;
    if (save) this.field.applyTouched(save.terrain);
    onProgress(0.8, 'Tracing passages');
    this.nav = new NavGrid(this.field);
    this.nav.build();
    this.field.onChange((aabb) => this.onTerrainChange(aabb));
    const L = this.layout;
    this.pools = [
      { name: 'Seep of Waking', x: L.pool.c[0], y: L.pool.c[1] - 0.35, z: L.pool.c[2], r: L.pool.r },
      { name: 'Glasswood Seep', x: L.glassPool.c[0], y: L.glassPool.c[1] - 0.45, z: L.glassPool.c[2], r: L.glassPool.r },
    ];
    for (const p of this.pools) { p.center = { x: p.x, y: p.y, z: p.z }; p.edge = this.poolEdge(p); }
    const sig = L.signal;
    this.signalStand = this.findSignalStand() || this.standNear(sig.x + 4.6, sig.y + 1, sig.z + 1.5) || { x: sig.x + 4.6, y: sig.y, z: sig.z };
    onProgress(0.9, 'Waking the kin');
    if (save) this.load(save);
    else this.populate();
    onProgress(1, 'Ready');
  }
  // Where kin stand to listen to the Sleeper: open floor beside it (never on its body), in the
  // largest walkable region around it so the colony can actually reach the spot once it digs in.
  findSignalStand() {
    const nav = this.nav, sig = this.layout.signal;
    nav.labelComponents();
    const sizes = new Map();
    for (let i = 0; i < nav.comp.length; i++) if (nav.comp[i] >= 0) sizes.set(nav.comp[i], (sizes.get(nav.comp[i]) || 0) + 1);
    let best = null, bs = -1e9;
    for (let z = Math.floor(sig.z - 10); z <= sig.z + 10; z++) for (let x = Math.floor(sig.x - 10); x <= sig.x + 10; x++) for (let y = 1; y < nav.H - 1; y++) {
      if (x < 0 || z < 0 || x >= nav.W || z >= nav.D) continue;
      const id = nav.id(x, y, z), h = nav.h[id];
      if (Number.isNaN(h)) continue;
      if (this.field.materialAt(x + 0.5, h - 0.3, z + 0.5) === MAT.SLEEPER) continue;
      const d = Math.hypot(x + 0.5 - sig.x, (h - sig.y) * 0.7, z + 0.5 - sig.z);
      if (d < 4.5 || d > 10) continue;
      const score = Math.min(400, sizes.get(nav.comp[id]) || 0) - d * 8;
      if (score > bs) { bs = score; best = { x: x + 0.5, y: h, z: z + 0.5 }; }
    }
    return best;
  }
  standNear(x, y, z) {
    const id = this.nav.nearest(x, y, z, 4);
    return id >= 0 ? this.nav.pos(id) : null;
  }
  poolEdge(p) {
    for (let r = p.r - 0.5; r < p.r + 4; r += 0.5) for (let a = 0; a < 6.28; a += 0.5) {
      const id = this.nav.nearest(p.x + Math.cos(a) * r, p.y + 0.5, p.z + Math.sin(a) * r, 1);
      if (id >= 0) return this.nav.pos(id);
    }
    return { x: p.x, y: p.y, z: p.z };
  }

  populate() {
    const L = this.layout;
    const hy = findFloor(this.field, L.heartmound.x, 16, L.heartmound.z);
    const hm = makeStructure('heartmound', { x: L.heartmound.x, y: hy, z: L.heartmound.z }, { time: 0 });
    hm.store = { fungus: 5, marrow: 2, grit: 2 };
    this.structures.push(hm);
    const morphs = ['delver', 'delver', 'bearer', 'bearer', 'weaver', 'weaver'];
    const used = new Set();
    for (let i = 0; i < 6; i++) {
      const g = randomGenome(this.rng, morphs[i]);
      let name; do { name = makeName(this.rng); } while (used.has(name)); used.add(name);
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const p = this.standNear(hm.x + Math.cos(a) * 3.2, hy + 0.5, hm.z + Math.sin(a) * 3.2) || { x: hm.x + 2, y: hy, z: hm.z };
      const c = createCreature(this, g, name, p, {
        heading: a + Math.PI, traits: rollTraits(this.rng, 2),
        needs: { charge: 0.55 + this.rng.next() * 0.25, saturation: 0.5 + this.rng.next() * 0.3, coherence: 0.6, integrity: 0.85 + this.rng.next() * 0.15 },
      });
      c.skills.dig += morphs[i] === 'delver' ? 2 : 0; c.skills.haul += morphs[i] === 'bearer' ? 2 : 0; c.skills.weave += morphs[i] === 'weaver' ? 2 : 0;
      c.prefer = ['dig', 'haul', 'weave', 'tend'][this.rng.int(0, 3)];
      c.nextThink = 2 + i * 0.7; // they wake one by one
      remember(this, c, 'Waking. Warm stone, amber light, others like me. A pressure from beyond the rock.', 'origin', 3);
      this.creatures.push(c);
    }
    // initial relationships from neural compatibility
    for (const a of this.creatures) for (const b of this.creatures) if (a !== b) relation(a, b.id).res = 0;
    // lantern mat clusters on the hollow floor, more near the seep
    const hc = L.hollow.c;
    let tries = 0;
    while (this.flora.length < 9 && tries++ < 200) {
      const near = this.rng.chance(0.6);
      const x = near ? L.pool.c[0] + this.rng.range(-6, 6) : hc[0] + this.rng.range(-11, 11);
      const z = near ? L.pool.c[2] + this.rng.range(-6, 6) : hc[2] + this.rng.range(-9, 9);
      if (Math.hypot(x - hm.x, z - hm.z) < 4) continue;
      this.addFlora(x, hc[1], z, 3);
    }
    for (let i = 0; i < 5; i++) this.addFlora(L.glass.c[0] + this.rng.range(-7, 7), L.glass.c[1], L.glass.c[2] + this.rng.range(-7, 7), 2);
    for (let i = 0; i < 4; i++) this.addFlora(L.marrow.c[0] + this.rng.range(-7, 7), L.marrow.c[1], L.marrow.c[2] + this.rng.range(-8, 8), 2);
    this.chronicle(`Six kin woke beside the Heartmound in ${BIOMES[0].name}. Somewhere beyond the rock, something is calling.`, 'origin');
  }
  addFlora(x, y, z, amount) {
    const fy = findFloor(this.field, x, y, z, 14);
    if (isNaN(fy)) return null;
    if (this.flora.some((f) => Math.hypot(f.x - x, f.z - z) < 1.8)) return null;
    if (this.field.sample(x, fy + 0.8, z) > -0.5) return null;
    const fl = { id: this.nextFloraId++, x, y: fy, z, amount, max: amount, regrow: 0, reservedBy: null, seed: Math.floor(this.rng.next() * 1e6) };
    this.flora.push(fl);
    this.events.emit('floraAdded', fl);
    return fl;
  }

  // Lantern mat spreads: a healthy patch sends runners onto open floor beside it. Patches are lost
  // when the rock under them is dug away, so without this the colony slowly digs up its own food.
  spreadFlora(fl) {
    if (this.flora.length >= 28) return null;
    for (let k = 0; k < 6; k++) {
      const a = this.rng.next() * Math.PI * 2, r = 2.2 + this.rng.next() * 2.6;
      const x = fl.x + Math.cos(a) * r, z = fl.z + Math.sin(a) * r;
      const fy = findFloor(this.field, x, fl.y + 1.5, z, 4);
      if (isNaN(fy) || Math.abs(fy - fl.y) > 2) continue; // the same floor, not down in a pit
      const n = this.addFlora(x, fl.y + 1.5, z, 1);
      if (n) { n.max = 2; this.stats.floraSpread = (this.stats.floraSpread || 0) + 1; return n; }
    }
    return null;
  }

  get heartmound() { return this.structures[0]; }
  byId(id) { return this.creatures.find((c) => c.id === id); }
  // ten kin to begin with; each time the Heartmound swells (fed on surplus lumen) it can hold two more
  // a passage within a grown buttress's reach is held up: tremors pass it by
  shored(p) { return this.structures.some((s) => s.type === 'buttress' && s.state === 'mature' && dist3(s, p) < STRUCT_DEFS.buttress.guard * (s.mutation === 'rooted' ? 1.7 : 1)); }
  get popCap() { return 10 + 2 * (this.flags.swell || 0); }
  livingCount() { return this.creatures.filter((c) => c.alive).length; }
  storeTotal() { return Object.values(this.heartmound.store).reduce((a, b) => a + (b || 0), 0); }
  foodStock() { const s = this.heartmound.store; return (s.fungus || 0) + (s.marrow || 0) + (s.nectar || 0) * 2; }

  // ------------------------------------------------------------ main loop
  update(realDt) {
    if (this.paused) return 0;
    this.acc += Math.min(0.25, realDt) * this.speed;
    let steps = 0;
    while (this.acc >= this.dt && steps < 12) { this.step(); this.acc -= this.dt; steps++; }
    if (steps >= 12) this.acc = 0;
    return steps;
  }
  step() {
    const dt = this.dt;
    this.time += dt;
    for (const c of this.creatures) {
      if (!c.alive) continue;
      this.updateNeeds(c, dt);
      if (!c.alive) continue;
      if (c.controlled && this.controlFn) this.controlFn(c, dt);
      else updateAI(this, c, dt);
      this.separate(c);
    }
    for (const s of this.structures) updateStructure(this, s, dt);
    for (const t of this.threats) updateThreat(this, t, dt);
    this.threats = this.threats.filter((t) => t.alive || t.deathT < 20);
    this.signalT += dt;
    // after the Silence the Signal stops; after the Answer it quickens slightly, like a conversation
    if (this.signalT > (this.flags.ending === 'answer' ? 7 : 9)) { this.signalT = 0; if (this.flags.ending !== 'silence') this.events.emit('signalPulse', this.layout.signal); }
    this.stepCount = (this.stepCount || 0) + 1;
    if (this.stepCount % 30 === 0) this.slowUpdate(1);
  }
  slowUpdate(dt) {
    updateCollective(this, dt);
    this.storyteller.update(dt);
    for (const fl of this.flora) if (fl.amount < fl.max) { fl.regrow += dt; if (fl.regrow > ((fl.fedUntil || 0) > this.time ? 30 : 70)) { fl.regrow = 0; fl.amount++; } } // cultivated mat regrows faster
    // full patches spread slowly (about once every seven minutes each); fed ones three times as often
    for (let i = this.flora.length - 1; i >= 0; i--) { const fl = this.flora[i]; if (fl.amount >= fl.max && fl.max > 0 && this.rng.next() < dt / ((fl.fedUntil || 0) > this.time ? 140 : 420)) this.spreadFlora(fl); }
    for (const d of this.designations) {
      if (!d.done) { refreshDesignation(d, this.field); if (d.done) this.onDesignationDone(d); }
      else if (d.doneAt == null) this.onDesignationDone(d); // finished from inside a job
    }
    this.designations = this.designations.filter((d) => !d.done || this.time - (d.doneAt || this.time) < 3);
    this.checkDiscoveries();
    updateEnding(this, dt);
    updateInitiative(this);
    this.ghosts = this.ghosts.filter((g) => this.time - g.t < 240);
  }

  updateNeeds(c, dt) {
    const n = c.needs;
    const bio = biomeAt(this.layout, c.pos.x, c.pos.y, c.pos.z);
    c.biome = bio;
    const working = c.activity === 'dig' || c.activity === 'fight' || c.activity === 'run';
    const vor = c.traits.includes('voracious') ? 1.3 : 1;
    const youth = c.scale < 0.95 ? 0.7 : 1;
    n.charge = Math.max(0, n.charge - dt / 210 * (working ? 1.6 : 1) * vor * youth);
    n.saturation = Math.max(0, n.saturation - dt / 250 * (bio === 1 ? 1.6 : 1) * (working ? 1.3 : 1));
    if (n.charge > 0.3 && n.saturation > 0.2 && c.activity !== 'regen') n.integrity = Math.min(1, n.integrity + dt * 0.0012);
    if (c.activity === 'regen') n.integrity = Math.min(1, n.integrity + dt * 0.006);
    if (c.activity === 'dig' && this.field.materialAt(c.actPoint?.x ?? c.pos.x, c.actPoint?.y ?? c.pos.y, c.actPoint?.z ?? c.pos.z) === MAT.STONE) n.integrity = Math.max(0, n.integrity - dt * 0.0008);
    // starvation / desiccation erode the body
    if (n.charge <= 0) this.injure(c, dt * 0.006, 'starvation', true);
    if (n.saturation <= 0) this.injure(c, dt * 0.004, 'desiccation', true);
    // dissonant neighbours disturb coherence
    for (const o of this.creatures) {
      if (o === c || !o.alive) continue;
      const r = c.relations[o.id];
      if (!r) continue;
      const d = dist3(o.pos, c.pos);
      if (d < 3 && r.res < -0.4) n.coherence = Math.max(0, n.coherence - dt * 0.006);
      if (d < 4 && o.activity === c.activity && c.activity === 'dig') { r.res = Math.min(1, r.res + dt * 0.0015); r.shared += dt; }
    }
    // exposure → environmental adaptation for descendants
    if (bio === 1) c.exposure.lumen += dt * 0.002;
    if (bio === 2) c.exposure.signal += dt * 0.002;
    // the Signal is felt more strongly up close; deep-listeners sense it from farther away
    const sd = dist3(c.pos, this.layout.signal);
    if (sd < 14 && !c.knowledge.includes('signalClose')) learn(this, c, 'signalClose', 'The Signal is close enough to feel in my shell.');
    if (c.emoteT > 0) c.emoteT -= dt; else c.emote = null;
    if (c.hurtT > 0) c.hurtT -= dt;
    c.activityT += dt;
  }
  separate(c) {
    for (const o of this.creatures) {
      if (o === c || !o.alive) continue;
      const dx = c.pos.x - o.pos.x, dz = c.pos.z - o.pos.z;
      const d = Math.hypot(dx, dz), min = 0.85 * (c.scale + o.scale) / 2;
      if (d < min && d > 1e-4 && Math.abs(c.pos.y - o.pos.y) < 1) {
        const push = (min - d) * 0.25;
        const nx = c.pos.x + (dx / d) * push, nz = c.pos.z + (dz / d) * push;
        if (this.field.sample(nx, c.pos.y + 0.5, nz) < -0.3) { c.pos.x = nx; c.pos.z = nz; }
      }
    }
  }

  // ------------------------------------------------------------ terrain actions (shared by player and AI)
  dig(c, p, radius, strength) {
    const res = this.field.modifySphere(p.x, p.y, p.z, radius, 'carve', strength);
    let total = 0;
    c.spoil = c.spoil || {};
    for (const m in res.removed) {
      const n = res.removed[m]; total += n;
      c.spoil[m] = (c.spoil[m] || 0) + n;
      const info = MAT_INFO[m];
      while (info.yield && c.spoil[m] >= info.per) {
        c.spoil[m] -= info.per;
        const it = this.spawnItem(info.yield, this.dropPoint(c, p));
        if (info.yield !== 'grit' && it) {
          const first = !this.flags['found_' + info.yield];
          this.flags['found_' + info.yield] = true;
          if (first) { this.chronicle(`${c.name} exposed ${MAT_INFO[m].name} for the first time.`, 'discovery', [c.id], p); remember(this, c, `I opened the stone and found ${MAT_INFO[m].name}.`, 'discovery', 1.5); }
        }
      }
    }
    if (total) {
      this.stats.voxelsDug += total; c.stats.dug += total;
      gainXp(c, 'dig', total * 0.02);
      if (this.recentDigs.length > 200) this.recentDigs.shift();
      if (this.rng.next() < 0.3) this.recentDigs.push({ x: p.x, y: p.y, z: p.z });
      this.events.emit('dig', { c, p, total, mat: Number(Object.keys(res.removed)[0]) });
    }
    if (res.changed) this.events.emit('digContact', { c, p, mat: this.field.materialAt(p.x, p.y, p.z) });
    return total;
  }
  // Secrete resin (sealing/depositing). Consumes carried grit proportional to volume.
  secrete(c, p, radius, strength) {
    if (!c.carrying.includes('grit')) return 0;
    const res = this.field.modifySphere(p.x, p.y, p.z, radius, 'deposit', strength, MAT.RESIN);
    if (res.added) {
      c.resinUsed = (c.resinUsed || 0) + res.added;
      this.stats.voxelsFilled += res.added;
      while (c.resinUsed >= MAT_INFO[MAT.RESIN].per && c.carrying.includes('grit')) { c.resinUsed -= MAT_INFO[MAT.RESIN].per; c.carrying.splice(c.carrying.indexOf('grit'), 1); }
      gainXp(c, 'weave', res.added * 0.02);
      this.events.emit('secrete', { c, p });
    }
    return res.added;
  }
  dropPoint(c, p) {
    const x = (c.pos.x + p.x) / 2, z = (c.pos.z + p.z) / 2;
    const g = this.field.groundBelow(x, Math.max(c.pos.y, p.y) + 0.8, z, 4);
    return { x, y: isNaN(g) ? c.pos.y : g, z };
  }
  onTerrainChange(aabb) {
    this.nav.update(aabb);
    // loose items and flora resting on removed ground fall; buried ones are pushed up
    for (const it of this.items) {
      if (it.x < aabb.x0 - 1 || it.x > aabb.x1 + 1 || it.z < aabb.z0 - 1 || it.z > aabb.z1 + 1) continue;
      const g = this.field.groundBelow(it.x, it.y + 1.5, it.z, 8);
      if (!isNaN(g)) it.y = g;
    }
    for (const fl of this.flora) {
      if (fl.x < aabb.x0 - 1 || fl.x > aabb.x1 + 1 || fl.z < aabb.z0 - 1 || fl.z > aabb.z1 + 1) continue;
      const s = this.field.sample(fl.x, fl.y - 0.15, fl.z);
      if (s <= 0) { fl.amount = 0; fl.max = 0; fl.dead = true; }
    }
    if (this.flora.some((f) => f.dead)) { this.flora = this.flora.filter((f) => !f.dead); this.events.emit('floraChanged'); }
    this.events.emit('terrainChanged', aabb);
  }

  // ------------------------------------------------------------ items & logistics
  spawnItem(type, p) {
    const g = this.field.groundBelow(p.x, p.y + 1.2, p.z, 6);
    const it = { id: this.nextItemId++, type, x: p.x + (this.rng.next() - 0.5) * 0.5, y: isNaN(g) ? p.y : g, z: p.z + (this.rng.next() - 0.5) * 0.5, reservedBy: null, t: this.time };
    this.items.push(it);
    this.stats.itemsMade++;
    this.events.emit('itemSpawned', it);
    return it;
  }
  removeItem(it) { const i = this.items.indexOf(it); if (i >= 0) this.items.splice(i, 1); }
  pickUp(c, it) {
    if (c.carrying.length >= capacity(c)) return false;
    this.removeItem(it); c.carrying.push(it.type);
    this.events.emit('pickup', { c, type: it.type });
    return true;
  }
  dropAll(c) {
    for (const t of c.carrying) this.spawnItem(t, { x: c.pos.x, y: c.pos.y + 0.3, z: c.pos.z });
    c.carrying = [];
  }
  // Where should a carried resource go? Sites that need it, a hungry maw, else the Heartmound.
  bestDestination(type, c) {
    let best = null, bd = 1e9;
    for (const s of this.structures) {
      let want = 0;
      if (s.state === 'site') want = (missingMaterial(s)[type] || 0) - ((s.incoming || {})[type] || 0);
      else if (s.state === 'mature' && s.type === 'maw' && (type === 'marrow' || type === 'fungus') && ((s.store.marrow || 0) + (s.store.fungus || 0)) < 3) want = 1;
      else if (s.state === 'mature' && s.type === 'brood' && type === 'nectar' && (s.store.nectar || 0) < STRUCT_DEFS.brood.storeCap && !s.seeded) want = 1;
      if (want <= 0) continue;
      const d = dist3(s, c.pos);
      if (d < bd) { bd = d; best = s; }
    }
    return best || this.heartmound;
  }
  deliver(c, s) {
    let n = 0;
    const keep = [];
    for (const t of c.carrying) {
      if (s.state === 'site') {
        const miss = missingMaterial(s)[t] || 0;
        if (miss > 0) { s.have[t] = (s.have[t] || 0) + 1; n++; continue; }
        keep.push(t); continue;
      }
      // a brood takes nectar up to what it needs, and nothing else: the rest stays carried for the stores
      if (s.type === 'brood' && (t !== 'nectar' || (s.store.nectar || 0) >= STRUCT_DEFS.brood.storeCap)) { keep.push(t); continue; }
      if (s.type === 'heartmound' || s.type === 'maw' || s.type === 'brood') { s.store[t] = (s.store[t] || 0) + 1; n++; continue; }
      keep.push(t);
    }
    c.carrying = keep;
    if (n) {
      this.events.emit('deliver', { c, s, n });
      if (s.state === 'site' && materialsComplete(s) && !s.matsAnnounced) { s.matsAnnounced = true; this.events.emit('siteReady', s); }
    }
    if (keep.length && s !== this.heartmound) { /* leftovers go home next trip */ }
    return n;
  }

  // ------------------------------------------------------------ designations & structures (player intent)
  designate(kind, a, b, radius, priority = 3, silent = false) {
    const d = makeDesignation(kind, a, b, radius, priority);
    d.created = this.time;
    refreshDesignation(d, this.field);
    if (d.done) return null;
    this.designations.push(d);
    for (const c of this.creatures) if (c.alive && c.inChorus && !c.controlled) c.nextThink = Math.min(c.nextThink, this.time + 0.3 + this.rng.next());
    if (!silent) this.events.emit('designated', d);
    return d;
  }
  cancelDesignation(id) {
    const d = this.designations.find((x) => x.id === id);
    if (!d) return;
    d.done = true; d.doneAt = this.time - 10;
    if (this.flags.init && this.flags.init.desId === id) this.flags.init.cancelled = true;
    for (const c of this.creatures) if (c.task && c.task.key === 'dig' + id) releaseTask(c);
  }
  onDesignationDone(d) {
    d.doneAt = this.time;
    if (!d.owner) this.events.emit('designationDone', d);
  }
  canPlace(type, p) {
    const def = STRUCT_DEFS[type];
    const g = this.field.groundBelow(p.x, p.y + 1.5, p.z, 4);
    if (isNaN(g)) return { ok: false, why: 'Needs solid ground' };
    if (this.field.sample(p.x, g + 1.4, p.z) > -0.2) return { ok: false, why: 'Too cramped — excavate more room' };
    for (const s of this.structures) if (dist3(s, { x: p.x, y: g, z: p.z }) < def.radius + STRUCT_DEFS[s.type].radius + 0.8) return { ok: false, why: `Too close to the ${STRUCT_DEFS[s.type].name}` };
    if (this.nav.nearest(p.x, g + 0.2, p.z, 2) < 0) return { ok: false, why: 'Unreachable by the kin' };
    // a buttress is a pillar: it needs a roof to hold up
    if (type === 'buttress') {
      const roof = this.field.raycast(p.x, g + 0.6, p.z, 0, 1, 0, 6);
      if (!roof) return { ok: false, why: 'No roof within reach to hold up' };
      return { ok: true, y: g, h: roof.y - g };
    }
    return { ok: true, y: g };
  }
  placeStructure(type, p) {
    const chk = this.canPlace(type, p);
    if (!chk.ok) return chk;
    const s = makeStructure(type, { x: p.x, y: chk.y, z: p.z }, { time: this.time });
    if (chk.h) s.h = chk.h;
    this.structures.push(s);
    this.events.emit('structurePlaced', s);
    for (const c of this.creatures) if (c.alive && !c.controlled) c.nextThink = Math.min(c.nextThink, this.time + 0.5 + this.rng.next());
    return { ok: true, s };
  }
  cancelStructure(id) {
    const s = this.structures.find((x) => x.id === id);
    if (!s || s.type === 'heartmound' || s.state !== 'site') return;
    for (const k in s.have) for (let i = 0; i < s.have[k]; i++) this.spawnItem(k, s);
    this.structures.splice(this.structures.indexOf(s), 1);
    if (this.flags.init && this.flags.init.siteId === id) { this.flags.init.siteId = null; this.flags.init.cancelled = true; }
    this.events.emit('structureRemoved', s);
  }
  matureStructure(s) {
    s.state = 'mature'; s.matureAt = this.time; s.vitality = 1;
    const def = STRUCT_DEFS[s.type];
    const names = s.builtBy.map((id) => this.byId(id)?.name).filter(Boolean);
    this.chronicle(`The ${def.name} has matured${names.length ? `, cultivated by ${names.join(', ')}` : ''}.`, 'growth', s.builtBy, s);
    for (const id of s.builtBy) { const c = this.byId(id); if (c) remember(this, c, `I grew the ${def.name} with my own secretions. It pulses now.`, 'growth', 1.6); }
    this.events.emit('structureMatured', s);
    if (!this.flags['built_' + s.type]) { this.flags['built_' + s.type] = true; }
  }

  // ------------------------------------------------------------ queries used by the AI
  findFood(c) {
    let best = null, bd = 1e9, any = null, ad = 1e9;
    // only food this kin can walk to (connectivity is cheap once labelled; 1 = not sure yet, allowed)
    const from = this.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2); // the same footing the walled-in check uses
    const consider = (pos, value, take, reach) => {
      const d = dist3(pos, c.pos) / (0.4 + value);
      if (d < ad) { ad = d; any = { pos, take, reach }; }
      if (d >= bd) return;
      if (from >= 0) { const to = this.nav.nearest(pos.x, pos.y + 0.3, pos.z, 2); if (to >= 0 && this.nav.connectivity(from, to) === 0) return; }
      bd = d; best = { pos, take, reach };
    };
    for (const s of this.structures) {
      if (s.state !== 'mature') continue;
      if (s.type === 'maw' && (s.store.nectar || 0) > 0) consider(s, 0.55, () => (s.store.nectar > 0 ? (s.store.nectar--, 0.55) : 0), 2.4);
      if (s.type === 'heartmound') {
        const st = s.store;
        if ((st.nectar || 0) > 0) consider(s, 0.55, () => (st.nectar > 0 ? (st.nectar--, 0.55) : 0), 2.4);
        else if ((st.fungus || 0) > 0) consider(s, 0.3, () => (st.fungus > 0 ? (st.fungus--, 0.3) : 0), 2.4);
        else if ((st.marrow || 0) > 0) consider(s, 0.18, () => (st.marrow > 0 ? (st.marrow--, 0.18) : 0), 2.4);
      }
    }
    for (const fl of this.flora) if (fl.amount >= 1 && !fl.reservedBy) consider(fl, 0.25, () => (fl.amount >= 1 ? (fl.amount--, fl.regrow = 0, 0.28) : 0), 1.5);
    for (const it of this.items) if (!it.reservedBy && (it.type === 'fungus' || it.type === 'nectar')) consider(it, it.type === 'nectar' ? 0.55 : 0.3, () => { if (!this.items.includes(it)) return 0; this.removeItem(it); return it.type === 'nectar' ? 0.55 : 0.3; }, 1.1);
    // nothing reachable by the labels: try the nearest anyway (a failed trip triggers stuck handling)
    return best || any;
  }
  nearestPool(c) {
    let best = null, bd = 1e9, any = null, ad = 1e9;
    // the closest seep this kin can actually walk to, skipping ones it recently failed to reach
    const from = this.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2); // the same footing the walled-in check uses
    this.pools.forEach((p, i) => {
      const d = dist3(p.edge, c.pos);
      if (d < ad) { ad = d; any = p; any._i = i; }
      if (d >= bd || (c.blacklist['pool' + i] || 0) > this.time) return;
      const to = this.nav.nearest(p.edge.x, p.edge.y, p.edge.z, 1);
      if (to < 0 || (from >= 0 && this.nav.connectivity(from, to) === 0)) return;
      bd = d; best = p; best._i = i;
    });
    return best || any;
  }
  // Nearest ripe patch this kin can walk to. Patches walled off by rock are skipped: hungry kin
  // used to set out for the closest patch behind a wall, fail, and pick the next one behind it.
  nearestFlora(c) {
    let best = null, bd = 1e9;
    const from = this.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2);
    for (const fl of this.flora) {
      if (fl.amount < 1 || fl.reservedBy) continue;
      const d = dist3(fl, c.pos); if (d >= bd || !this.canReach(from, fl)) continue;
      bd = d; best = fl;
    }
    return best;
  }
  // false only when the nav labels say the point is certainly cut off from node `from`
  canReach(from, p) {
    if (from < 0) return true;
    const to = this.nav.nearest(p.x, p.y + 0.3, p.z, 2);
    return to < 0 || this.nav.connectivity(from, to) !== 0;
  }
  bestCommunePartner(c) {
    let best = null, bs = -1e9;
    for (const o of this.creatures) {
      if (o === c || !o.alive || o.controlled) continue;
      const r = c.relations[o.id];
      const res = r ? r.res : 0;
      if (res < -0.35) continue; // avoid dissonant minds
      const s = res * 2 - dist3(o.pos, c.pos) / 20 + (r?.tether ? 0.5 : 0);
      if (s > bs) { bs = s; best = o; }
    }
    return best;
  }
  nearestThreat(p, range) {
    let best = null, bd = range;
    for (const t of this.threats) { if (!t.alive || t.docile) continue; const d = dist3(t.pos, p); if (d < bd) { bd = d; best = t; } }
    return best;
  }
  damageThreat(t, amt, by) { damageThreat(this, t, amt, by); }
  pickExploreTarget(c, purpose) {
    if (purpose === 'signal') {
      const s = this.layout.signal;
      // walk to the reachable node closest to the Signal
      let best = null, bd = 1e9;
      this.nav.search(c.pos, (id, p) => { const d = dist3(p, s); if (d < bd) { bd = d; best = p; } return false; }, 6000);
      return best;
    }
    if (purpose === 'echo' && c.echoTarget) { const t = c.echoTarget; c.echoTarget = null; return this.standNear(t.x, t.y + 0.5, t.z); }
    let pick = null; const want = 8 + this.rng.next() * 14; let k = 0;
    this.nav.search(c.pos, (id, p) => { k++; if (dist2(p, c.pos) > want && this.rng.next() < 0.08) { pick = p; return true; } return false; }, 5000);
    return pick;
  }
  // An unbound kin designs its own excavation toward what it believes in.
  unboundDig(c) {
    const s = this.layout.signal;
    const dx = s.x - c.pos.x, dz = s.z - c.pos.z, l = Math.hypot(dx, dz) || 1;
    const towardSignal = c.belief.call >= c.belief.warning;
    const dir = towardSignal ? { x: dx / l, z: dz / l } : { x: -dz / l, z: dx / l };
    const a = { x: c.pos.x + dir.x * 1.2, y: c.pos.y + 1.0, z: c.pos.z + dir.z * 1.2 };
    const b = { x: c.pos.x + dir.x * 7, y: c.pos.y + 1.0 + (towardSignal ? (s.y - c.pos.y) / l * 3 : 0), z: c.pos.z + dir.z * 7 };
    const d = this.designate('dig', a, b, 1.15, 2, true);
    if (d) { d.owner = c.id; remember(this, c, towardSignal ? 'I am cutting my own passage toward the Signal.' : 'I am cutting my own passage away from it all.', 'chorus', 1); }
  }

  // ------------------------------------------------------------ life & death
  injure(c, amt, cause, silent = false) {
    if (!c.alive) return;
    const mult = c.traits.includes('thinShell') ? 1.5 : 1;
    c.needs.integrity = Math.max(0, c.needs.integrity - amt * mult);
    if (!silent) {
      c.hurtT = 0.6;
      if (cause === 'gnawer' && !c.controlled) c.nextThink = Math.min(c.nextThink, this.time); // being bitten: decide again now
      const parts = ['foreleg', 'midleg', 'hindleg', 'crown stalk', 'dorsal plate', 'lumen-sac'];
      const part = parts[Math.floor(this.rng.next() * parts.length)];
      c.injuries.push({ part, severity: amt, t: this.time, cause });
      if (amt > 0.2 && part.includes('leg') && c.lostLeg < 0 && this.rng.next() < 0.35) {
        c.lostLeg = 2 + Math.floor(this.rng.next() * 4);
        remember(this, c, `I lost a leg to the ${cause}. I walk differently now.`, 'harm', 2.5);
        this.chronicle(`${c.name} lost a leg in a ${cause}. It will carry the wound for the rest of its life.`, 'hardship', [c.id]);
      }
      this.events.emit('hurt', { c, amt, cause });
      for (const o of this.creatures) if (o !== c && o.alive && dist3(o.pos, c.pos) < 6) { const r = relation(o, c.id); r.res += 0.02; }
    }
    if (c.needs.integrity <= 0) this.kill(c, cause);
  }
  kill(c, cause) {
    if (!c.alive) return;
    c.alive = false; c.deathTime = this.time; c.cause = cause;
    releaseTask(c);
    if (c.carrying.length) this.dropAll(c);
    c.activity = 'dead';
    this.stats.deaths++;
    this.deaths.push({ id: c.id, name: c.name, t: this.time, pos: { ...c.pos }, memories: c.memories.filter((m) => m.kind !== 'shared').slice(-10), skills: { ...c.skills }, echoed: false });
    for (const o of this.creatures) if (o.alive) {
      const r = o.relations[c.id];
      const close = dist3(o.pos, c.pos) < 10;
      if (close || (r && r.res > 0.3)) remember(this, o, `${c.name} died (${cause}). ${r && r.res > 0.3 ? 'A part of my pattern went quiet with it.' : 'I felt the chorus thin.'}`, 'death', r && r.res > 0.3 ? 2.5 : 1.2);
      if (r && r.res > 0.3) o.needs.coherence = Math.max(0, o.needs.coherence - 0.25);
    }
    this.tension = Math.min(1, this.tension + 0.3);
    this.chronicle(`${c.name} died — ${cause}. It had lived ${Math.round((this.time - c.born) / 60)} minutes, dug ${Math.round(c.stats.dug / 25)} spans of stone and carried ${c.stats.hauled} loads.`, 'death', [c.id], c.pos);
    this.events.emit('death', c);
  }
  birth(brood) {
    this.lastBirth = this.time;
    const parents = (brood.parents || []).map((id) => this.byId(id)).filter(Boolean);
    const [a, b] = parents.length >= 2 ? parents : this.creatures.filter((c) => c.alive).slice(0, 2);
    if (!a || !b) return;
    const env = { lumenExposure: Math.min(1, (a.exposure.lumen + b.exposure.lumen) / 2), signalExposure: Math.min(1, (a.exposure.signal + b.exposure.signal) / 2 + (brood.mutation === 'ancestral' ? 0.3 : 0)) };
    const g = blendGenome(this.rng, a.genome, b.genome, env);
    const traits = [];
    if (this.rng.next() < 0.6) traits.push(this.rng.pick(a.traits)); if (this.rng.next() < 0.6) traits.push(this.rng.pick(b.traits));
    const uniq = [...new Set(traits)].filter(Boolean);
    while (uniq.length < 2) { const t = rollTraits(this.rng, 1, uniq)[0]; uniq.push(t); }
    const echo = this.flags.nextBirthEcho || brood.mutation === 'ancestral';
    if (echo) { uniq[1] = 'echoBorn'; this.flags.nextBirthEcho = false; }
    const name = makeName(this.rng);
    const p = this.standNear(brood.x + 1.2, brood.y + 0.5, brood.z) || { x: brood.x + 1, y: brood.y, z: brood.z };
    const c = createCreature(this, g, name, p, { traits: uniq, generation: Math.max(a.generation, b.generation) + 1, parents: [a.id, b.id], scale: 0.55, needs: { charge: 0.7, saturation: 0.7, coherence: 0.9, integrity: 1 } });
    c.knowledge = [...this.colonyKnowledge];
    // memory inheritance: one memory from each parent
    for (const par of [a, b]) {
      const strong = [...par.memories].sort((x, y) => y.weight - x.weight)[0];
      if (strong) remember(this, c, `Inherited from ${par.name}: "${strong.text}"`, 'inherited', 2);
      relation(c, par.id).tether = true; relation(par, c.id).tether = true;
      relation(c, par.id).res = 0.4; relation(par, c.id).res = 0.4;
    }
    if (echo) remember(this, c, 'A memory from no one: a wide open space with no ceiling at all, and a cold light that does not flicker.', 'echo', 3);
    this.creatures.push(c);
    this.stats.births++;
    this.chronicle(`${c.name} emerged from the brood membrane — child of ${a.name} and ${b.name}, generation ${c.generation}.${g.mutation ? ` It carries a mutation (${g.mutation}).` : ''}${echo ? ' It remembers something neither parent ever saw.' : ''}${env.lumenExposure > 0.2 ? ' Its glow has shifted toward the lumen-blue of the Glasswood.' : ''}`, 'birth', [c.id, a.id, b.id], p);
    this.events.emit('birth', c);
  }

  // ------------------------------------------------------------ discovery
  checkDiscoveries() {
    for (const c of this.creatures) {
      if (!c.alive) continue;
      const b = c.biome;
      if (b === 1 && !this.flags.glasswood) {
        this.flags.glasswood = true;
        learn(this, c, 'glasswood', 'I walked into a cavern of cold blue crystal. It hums against the shell.');
        this.chronicle(`${c.name} broke through into ${BIOMES[1].name}: a cavern of conductive lumen crystal.`, 'discovery', [c.id], c.pos);
        this.events.emit('discovery', { key: 'glasswood', c });
      }
      if (b === 2 && !this.flags.marrow) {
        this.flags.marrow = true;
        learn(this, c, 'marrow', 'Beyond the west wall: ribs. Enormous ribs, older than anything.');
        this.chronicle(`${c.name} opened the way into ${BIOMES[2].name}. Ribs of a fossil as large as a cavern arch overhead.`, 'discovery', [c.id], c.pos);
        this.events.emit('discovery', { key: 'marrow', c });
      }
      if (!this.flags.sleeper && dist3(c.pos, this.layout.signal) < 8.5 && this.field.raycast(c.pos.x, c.pos.y + 0.8, c.pos.z, ...norm(this.layout.signal, c.pos), dist3(c.pos, this.layout.signal) - 3.5) === null) {
        this.flags.sleeper = true;
        learn(this, c, 'sleeper', 'The Signal comes from a body. Curled in the stone. Asleep. It is shaped like us.');
        c.belief.self += 0.2;
        this.chronicle(`${c.name} found the source of the Signal: a vast curled body sleeping in the stone of the Marrow Deep. Its outline is unsettlingly familiar.`, 'discovery', [c.id], this.layout.signal);
        this.events.emit('discovery', { key: 'sleeper', c });
        this.storyteller.next = Math.min(this.storyteller.next, this.time + 40);
        this.tension = Math.max(0, this.tension - 0.2);
      }
    }
  }
  onInsight(c) {
    const steps = [
      [2, 'The Signal repeats with a period of nine heartbeats. It is not random.'],
      [6, 'The Sleeper\'s pulse matches the Heartmound\'s, slowed down a hundredfold.'],
      [12, 'The Signal contains our own call-patterns. Some are names. One of them is the name of a kin who has not been born.'],
      [20, 'The Sleeper is not asleep. It is listening — to us.'],
    ];
    this.insightStep = this.insightStep || 0;
    while (this.insightStep < steps.length && this.insight >= steps[this.insightStep][0]) {
      const text = steps[this.insightStep][1];
      learn(this, c, 'insight' + this.insightStep, text);
      this.chronicle(`Interpretation (${c.name}): ${text}`, 'mystery', [c.id]);
      if (this.insightStep === 1) { this.spawnItem('memory', this.signalStand); this.spawnItem('memory', this.signalStand); }
      this.insightStep++;
      this.events.emit('insight', { step: this.insightStep, text });
    }
  }

  // ------------------------------------------------------------ chronicle
  chronicle(text, kind = 'event', refs = [], at = null) {
    const e = { t: this.time, text, kind, refs, at: at ? { x: at.x, y: at.y, z: at.z } : null };
    this.chron.push(e);
    this.events.emit('chronicle', e);
    return e;
  }

  // ------------------------------------------------------------ persistence
  serialize() {
    const strip = (c) => {
      const o = { ...c };
      delete o.task; delete o.taskGen; delete o.actPoint; delete o.lookPoint; delete o.blacklist; delete o.decision;
      o.activity = c.alive ? 'idle' : 'dead';
      return JSON.parse(JSON.stringify(o));
    };
    return {
      v: SAVE_VERSION, seed: this.seed, colonyName: this.colonyName, time: this.time, rng: this.rng.state,
      terrain: this.field.serializeTouched(),
      creatures: this.creatures.map(strip),
      items: this.items.map((i) => ({ ...i, reservedBy: null })),
      structures: this.structures.map((s) => ({ ...s, occupant: null, growers: {}, incoming: {}, seeders: s.seeded ? s.seeders : [] })),
      designations: this.designations.filter((d) => !d.done).map((d) => ({ id: d.id, kind: d.kind, a: d.a, b: d.b, radius: d.radius, priority: d.priority, owner: d.owner || null, total: d.total, initiative: !!d.initiative, ramp: d.ramp || null })),
      flora: this.flora, threats: this.threats.filter((t) => t.alive), ghosts: this.ghosts, deaths: this.deaths, chron: this.chron,
      colonyKnowledge: this.colonyKnowledge, flags: this.flags, priorities: this.priorities, stats: this.stats,
      insight: this.insight, insightStep: this.insightStep || 0, tension: this.tension, recentDigs: this.recentDigs.slice(-60), lastBirth: this.lastBirth ?? null,
      storyteller: this.storyteller.serialize(),
      ids: { creature: getNextCreatureId(), des: getNextDesId(), struct: getNextStructId(), threat: getNextThreatId(), item: this.nextItemId, flora: this.nextFloraId },
    };
  }
  load(o) {
    this.time = o.time; this.rng.state = o.rng; this.colonyName = o.colonyName;
    this.creatures = o.creatures.map((c) => ({ ...c, task: null, taskGen: null, nextThink: o.time + Math.random(), blacklist: {} }));
    this.items = o.items; this.structures = o.structures; this.flora = o.flora; this.threats = o.threats || [];
    this.ghosts = o.ghosts || []; this.deaths = o.deaths || []; this.chron = o.chron || [];
    this.colonyKnowledge = o.colonyKnowledge; this.flags = o.flags; this.priorities = o.priorities; this.stats = o.stats;
    this.insight = o.insight; this.insightStep = o.insightStep; this.tension = o.tension; this.recentDigs = o.recentDigs || []; this.lastBirth = o.lastBirth ?? undefined;
    this.storyteller.load(o.storyteller);
    setNextCreatureId(o.ids.creature); setNextDesId(o.ids.des); setNextStructId(o.ids.struct); setNextThreatId(o.ids.threat);
    this.nextItemId = o.ids.item; this.nextFloraId = o.ids.flora;
    this.designations = [];
    for (const d of o.designations) {
      const nd = makeDesignation(d.kind, d.a, d.b, d.radius, d.priority);
      nd.id = d.id; nd.owner = d.owner; nd.total = d.total; nd.created = this.time; nd.initiative = !!d.initiative; nd.ramp = d.ramp || null;
      refreshDesignation(nd, this.field);
      this.designations.push(nd);
    }
  }
}

function norm(a, b) { const dx = a.x - b.x, dy = a.y - (b.y + 0.8), dz = a.z - b.z, l = Math.hypot(dx, dy, dz) || 1; return [dx / l, dy / l, dz / l]; }
export { RES, BIOMES, makeGnawer };
