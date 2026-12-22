// Contracts: physical deliveries, resident requests, surveys, wildlife photos and street races.
// Generated from the town board, residents' needs, the courier business and story beats.
import * as THREE from 'three';
import { NPC_BY_ID, NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { SPECIES } from '../data/species.js';
import { PLACES, PLOTS } from '../world/layout.js';
import { ROAD_POINTS } from '../world/terrain.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, group, torus, sphere, cone } from '../gen/geo.js';
import { rng, pick, dist, clamp } from '../core/util.js';
import { firstName } from '../core/names.js';

const CARGO_COLORS = ['terracotta', 'teal', 'mustard', 'plum', 'moss'];
const DELIVERY_SPOTS = ['cafe', 'store', 'bakery', 'inn', 'garage', 'museum', 'hall', 'depot', 'res1', 'res2', 'res3', 'pier', 'lighthouse', 'home'];
export class Contracts {
  constructor(game) {
    this.game = game; this.loose = []; this.beacons = {}; this.race = null;
    game.bus.on('newDay', () => this.refresh());
    game.bus.on('observe', ({ p, c, beh }) => this.check('photo', p, { species: c.sid }));
    // town board
    const board = { x: -8, z: -22 };
    game.interactions.add({ id: 'townboard', pos: () => ({ x: board.x, y: game.world.height(board.x, board.z), z: board.z + 0.8 }), r: 2.6, label: () => 'Contract board', act: (p) => game.device.open(p, 'contracts') });
  }
  get C() { return this.game.state.contracts; }
  load() { if (!this.C.list.length) this.refresh(); this.rebuildWorld(); }
  place(id) { const g = this.game, pl = g.world.places[id]; if (!pl) return null; const p = pl.door || pl; return { x: p.x, z: p.z, name: g.world.buildings[id] ? g.world.buildings[id].def.name : id }; }
  make(type, o = {}) {
    const C = this.C, r = rng(this.game.state.day * 131 + C.nextId * 7);
    const c = { id: C.nextId++, type, status: 'open', by: null, day: this.game.state.day, ...o };
    if (type === 'delivery') {
      const from = o.from || pick(r, DELIVERY_SPOTS), to = o.to || pick(r, DELIVERY_SPOTS.filter((d) => d !== from));
      const fp = this.place(from), tp = this.place(to);
      const d = dist(fp.x, fp.z, tp.x, tp.z);
      Object.assign(c, { from, to, color: pick(r, CARGO_COLORS), count: o.count || 1, reward: o.reward || Math.round(30 + d * 0.9), title: o.title || `Parcel: ${fp.name} → ${tp.name}`, desc: o.desc || `Carry or drive a parcel ${Math.round(d)}m across the region.` });
      c.picked = 0; c.delivered = 0;
    } else if (type === 'fetch') {
      const n = o.npc || pick(r, NPCS.filter((x) => x.likes.length)).id; const def = NPC_BY_ID[n]; const item = o.item || pick(r, def.likes.filter((i) => ITEMS[i]));
      if (!item) return null;
      Object.assign(c, { npc: n, item, reward: o.reward || ITEMS[item].value * 3 + 25, title: `${firstName(def)} wants ${ITEMS[item].name}`, desc: `Bring ${ITEMS[item].name} to ${def.name}. ${def.role}s are particular.` });
    } else if (type === 'photo') {
      const sp = o.species || pick(r, Object.keys(SPECIES).filter((s) => s !== 'rustmite'));
      Object.assign(c, { species: sp, reward: o.reward || 45, title: `Field photo: ${SPECIES[sp].name}`, desc: `Sable wants a fresh Field Lens observation of a ${SPECIES[sp].name}.` });
    } else if (type === 'survey') {
      const spots = [['cliffs', 'Survey the north cliffs'], ['highmeadow', 'Survey the high meadow'], ['coast', 'Survey the western shallows'], ['forest', 'Survey the deep forest']];
      const [pl, t] = o.place ? [o.place, o.title] : pick(r, spots);
      Object.assign(c, { place: pl, reward: o.reward || 70, title: t, desc: 'Agnes wants fresh notes on the terrain. Reach the spot and take a reading.' });
    } else if (type === 'race') {
      Object.assign(c, { reward: 220, title: 'Dash\'s Coast Run', desc: 'Drive through every ring from the race flag to the lighthouse and back in under 75 seconds.', limit: 75 });
    }
    return c;
  }
  refresh() {
    const C = this.C;
    C.list = C.list.filter((c) => c.status === 'active' || (c.status === 'open' && this.game.state.day - c.day < 2));
    const open = C.list.filter((c) => c.status === 'open').length;
    const wanted = 4 + (this.game.state.businesses.courier && this.game.state.businesses.courier.open ? 2 : 0);
    const types = ['delivery', 'fetch', 'delivery', 'photo', 'survey', 'delivery'];
    for (let i = open; i < wanted; i++) { const c = this.make(types[(this.game.state.day + i) % types.length]); if (c) C.list.push(c); }
    if (this.game.state.flags.raceUnlocked && !C.list.some((c) => c.type === 'race' && c.status !== 'done')) C.list.push(this.make('race'));
  }
  accept(c, p) {
    if (c.status !== 'open') return;
    c.status = 'active'; c.by = p.slot;
    this.game.toast(p, `Accepted: ${c.title}`); this.game.audio.sfx('click');
    this.game.share(p, `${p.name} took the contract “${c.title}”.`);
    this.rebuildWorld();
  }
  abandon(c) { c.status = 'open'; c.by = null; this.loose = this.loose.filter((l) => { if (l.contract === c.id) { this.game.scene.remove(l.mesh); this.game.interactions.remove(l.iid); return false; } return true; }); this.rebuildWorld(); }
  complete(c, p, bonus = 0) {
    const g = this.game;
    c.status = 'done'; this.C.completed++;
    if (c.type === 'delivery' && g.weather && g.weather.raining()) { const rb = Math.round(c.reward * 0.25); bonus += rb; g.toast(p, `☂ Rain bonus +◈${rb}`); }
    g.addFunds(c.reward + bonus, `Contract: ${c.title}`);
    if (g.standing) g.standing.add(2); else g.state.reputation += 2; p.rec.xp.explorer += 4;
    if (c.npc) g.npcs.befriend(c.npc, p.slot, 2);
    if (c.type === 'delivery') { g.state.stats.deliveries++; const to = g.npcs.list.find((n) => n.def.home === c.to || n.def.work === c.to); if (to) { g.npcs.remember(to.id, `${p.name} delivered a parcel to me`); g.npcs.befriend(to.id, p.slot, 1); } }
    g.banner(p, 'Contract complete', `${c.title} · +◈${c.reward + bonus}`);
    g.share(p, `${p.name} completed “${c.title}”.`);
    this.C.list = this.C.list.filter((x) => x !== c);
    g.bus.emit('contractDone', { c, p });
    this.rebuildWorld();
  }
  mine(p) { return this.C.list.filter((c) => c.status === 'active' && c.by === p.slot); }
  /** World representation: pickup crates, drop zones, beacons, race rings. */
  rebuildWorld() {
    const g = this.game;
    for (const k of Object.keys(this.beacons)) { g.scene.remove(this.beacons[k]); delete this.beacons[k]; }
    for (const id of [...g.interactions.items.keys()]) if (id.startsWith('ct_')) g.interactions.remove(id);
    for (const c of this.C.list) {
      if (c.status !== 'active') continue;
      const col = g.players[c.by] ? g.players[c.by].def.color : '#E8B84B';
      if (c.type === 'delivery') {
        const fp = this.place(c.from), tp = this.place(c.to);
        if (c.picked < c.count) {
          this.beacon('p' + c.id, fp.x, fp.z, col);
          g.interactions.add({ id: 'ct_pick' + c.id, prio: 1, pos: () => ({ x: fp.x, y: g.world.height(fp.x, fp.z), z: fp.z }), r: 3, label: (p) => (p.carry ? null : `Pick up parcel (${c.title.split(':')[0]})`), act: (p) => { c.picked++; p.pickUpCarry({ item: 'parcel', contract: c.id, color: c.color }); g.audio.sfx('thunk', p.pos); if (c.picked >= c.count) this.rebuildWorld(); } });
        }
        this.beacon('d' + c.id, tp.x, tp.z, col, true);
        g.interactions.add({ id: 'ct_drop' + c.id, acceptsCarry: true, pos: () => ({ x: tp.x, y: g.world.height(tp.x, tp.z), z: tp.z }), r: 3.5, prio: 1,
          label: (p) => { if (p.carry && p.carry.contract === c.id) return 'Deliver parcel'; const v = this.vehicleWith(c, tp); return v ? `Unload parcel from the ${v.spec.name}` : null; },
          act: (p) => { if (p.carry && p.carry.contract === c.id) { p.carry = null; p.anim.stopAction('carry'); this.delivered(c, p); } else { const v = this.vehicleWith(c, tp); if (v) { v.cargo = v.cargo.filter((x) => x.contract !== c.id || (this.delivered(c, p), false)); g.vehicles.refreshCargo(v); } } } });
      } else if (c.type === 'fetch') {
        const n = g.npcs.byId[c.npc];
        g.interactions.add({ id: 'ct_fetch' + c.id, pos: () => (n.visible ? { x: n.pos.x, y: n.pos.y, z: n.pos.z } : null), get loc() { return n.loc || 'world'; }, r: 2.6, prio: 1, label: (p) => (p.hasItem(c.item) ? `Give ${ITEMS[c.item].name} to ${firstName(n.def)}` : null), act: (p) => { p.give(c.item, -1); this.complete(c, p); } });
      } else if (c.type === 'survey') {
        const z = g.world.zones[c.place] || PLACES[c.place]; const x = z[0], zz = z[1];
        this.beacon('s' + c.id, x, zz, col);
        g.interactions.add({ id: 'ct_survey' + c.id, pos: () => ({ x, y: g.world.height(x, zz), z: zz }), r: 6, label: () => 'Take a survey reading', act: (p) => { p.anim.play('lens', 1.4); setTimeout(() => this.complete(c, p, p.rec.equipment.includes('scanner') ? 30 : 0), 900); } });
      } else if (c.type === 'race') {
        this.beacon('r' + c.id, 56, 12, col);
      }
    }
  }
  vehicleWith(c, tp) { return this.game.vehicles.list.find((v) => v.cargo.some((x) => x.contract === c.id) && dist(v.x, v.z, tp.x, tp.z) < 12); }
  delivered(c, p) { c.delivered++; this.game.audio.sfx('coin', p.pos); if (c.delivered >= c.count) this.complete(c, p, c.express ? 30 : 0); }
  beacon(key, x, z, color, ring) {
    const g = this.game, b = group(g.scene, { p: [x, g.world.height(x, z) + 3.2, z] });
    part(b, cone(0.35, 0.8, 4), glowM(color, 'beacon' + color), { r: [Math.PI, 0, 0], cast: false });
    part(b, sphere(0.18, 10, 8), M('brass'), { p: [0, 0.55, 0], cast: false });
    if (ring) part(b, torus(1.6, 0.06, 6, 32), glowM(color, 'beacon' + color), { p: [0, -3.1, 0], r: [Math.PI / 2, 0, 0], cast: false });
    b.userData.beacon = true; this.beacons[key] = b;
  }
  cargoMesh(c) { return createProp('cargoBox', { color: c.color }); }
  dropCargo(p, c) {
    const g = this.game, mesh = this.cargoMesh(c);
    const x = p.pos.x + Math.sin(p.yaw) * 0.8, z = p.pos.z + Math.cos(p.yaw) * 0.8, y = g.groundAt(x, z, p.pos.y + 1, p.loc);
    mesh.position.set(x, y + 0.22, z); g.scene.add(mesh);
    const l = { c, mesh, contract: c.contract, iid: 'loose' + Math.random() };
    g.interactions.add({ id: l.iid, loc: p.loc, pos: { x, y, z }, r: 2, label: (q) => (q.carry ? null : 'Pick up parcel'), act: (q) => { q.pickUpCarry(c); g.scene.remove(mesh); g.interactions.remove(l.iid); this.loose = this.loose.filter((o) => o !== l); } });
    this.loose.push(l);
  }
  check(type, p, data) {
    for (const c of this.mine(p)) {
      if (c.type === 'photo' && type === 'photo' && data.species === c.species) this.complete(c, p);
    }
  }
  // ---- race
  raceRings() {
    if (this.rings) return this.rings;
    const pts = [...ROAD_POINTS.main.filter((q) => q[0] > -15 && q[0] < 62).reverse(), ...ROAD_POINTS.harbor, ...ROAD_POINTS.lighthouse];
    const ring = []; for (let i = 0; i < pts.length; i += 4) ring.push(pts[i]);
    ring.push(...ring.slice(0, -1).reverse());
    return (this.rings = ring.map((q) => ({ x: q[0], z: q[1] })));
  }
  update(dt) {
    const g = this.game;
    for (const b of Object.values(this.beacons)) { b.rotation.y += dt * 1.5; b.children[0].position.y = Math.sin(g.time * 2) * 0.2; }
    // start race
    const rc = this.C.list.find((c) => c.type === 'race' && c.status === 'active');
    if (rc && !this.race) {
      const p = g.players[rc.by];
      if (p && p.mode === 'vehicle' && p.vehicle.seat === 0 && !p.vehicle.veh.isMount && dist(p.pos.x, p.pos.z, 56, 12) < 8) this.startRace(rc, p);
    }
    if (this.race) this.updateRace(dt);
  }
  startRace(c, p) {
    const g = this.game, rings = this.raceRings();
    this.race = { c, p, i: 0, t: 0, meshes: [] };
    rings.forEach((r, i) => { const m = group(g.scene, { p: [r.x, g.world.height(r.x, r.z) + 2.4, r.z] }); part(m, torus(3.2, 0.22, 8, 36), glowM(i === rings.length - 1 ? 'mustard' : 'glow', 'race'), { cast: false }); m.visible = i < 2; this.race.meshes.push(m); });
    g.banner(p, 'Coast Run!', 'Through every ring – 75 seconds. Go!'); g.audio.sfx('fanfare');
  }
  updateRace(dt) {
    const g = this.game, R = this.race, rings = this.raceRings();
    R.t += dt;
    const r = rings[R.i];
    for (const [i, m] of R.meshes.entries()) { m.visible = i >= R.i && i < R.i + 2; const v = R.p.vehicle && R.p.vehicle.veh; if (v) m.lookAt(v.x, m.position.y, v.z); }
    if (R.p.mode !== 'vehicle') { this.endRace(false, 'You left the vehicle.'); return; }
    if (dist(R.p.pos.x, R.p.pos.z, r.x, r.z) < 6) { R.i++; g.audio.sfx('chime'); if (R.i >= rings.length) return this.endRace(R.t <= R.c.limit); }
    g.huds[R.p.slot].set('race', '.hud-obj', `<b>Coast Run</b> · ring ${R.i + 1}/${rings.length} · ${R.t.toFixed(1)}s / ${R.c.limit}s`);
    if (R.t > R.c.limit + 30) this.endRace(false, 'Out of time.');
  }
  endRace(win, why) {
    const g = this.game, R = this.race; this.race = null;
    for (const m of R.meshes) g.scene.remove(m);
    if (win) { this.complete(R.c, R.p, Math.round(Math.max(0, R.c.limit - R.t) * 4)); g.state.stats.races++; g.npcs.remember('dash', `${R.p.name} beat my Coast Run time`); g.npcs.befriend('dash', R.p.slot, 3); }
    else { g.toast(R.p, `Race over – ${why || `${R.t.toFixed(1)}s, not fast enough`}. Drive back to the flag to retry.`, 'big'); }
  }
}
