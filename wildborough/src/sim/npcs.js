// Persistent residents: daily schedules, physical presence at work, memories, friendships, employment.
// Simulation LOD: near residents animate fully; distant ones are updated abstractly and hidden.
import * as THREE from 'three';
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { createCharacter, holdProp, setFar } from '../gen/character.js';
import { createProp } from '../gen/props.js';
import { Animator } from '../anim/animator.js';
import { clamp, damp, dampAngle, wrapAngle, rng, pick } from '../core/util.js';
import { firstName } from '../core/names.js';
import { Paths } from '../world/paths.js';

/** Sitting down somewhere and staying put: on a bench they picked in town, or in a seat indoors. Chats and goodbyes
 *  never pull someone like this to their feet; they turn their head instead. */
export const seated = (n) => (!!n && n.activity === 'sit' && (n.job ? n.job.phase === 'do' && !!n.job.at.seat : n.poi ? n.poi.phase === 'do' && n.poi.s.kind === 'bench' : !!n.insideSeat)) || !!(n && n.eventDest && n.eventDest.sit && ((n.evening && n.evening.arrived) || n.beach));
/** Settled at a spot they mean to stay at for now: seated, or waiting out the rain under an awning. */
export const settled = (n) => seated(n) || !!(n && n.poi && n.poi.phase === 'do' && n.poi.s.kind === 'shelter');

const SPEED = { energetic: 1.75, bouncy: 1.7, bold: 1.55, calm: 1.35, shy: 1.3, sly: 1.45, elderly: 1.0 };
export class NPCs {
  constructor(game) {
    this.game = game; this.list = []; this.byId = {};
    this.r = rng(77);
    for (const def of NPCS) this.spawn(def);
    this.placeAll(true);
  }
  spawn(def) {
    const game = this.game, r = this.r;
    const ch = createCharacter({ ...def.look, name: def.name }, { far: true });
    const n = { def, id: def.id, ch, anim: new Animator(ch), pos: new THREE.Vector3(), yaw: r() * 6, target: null, activity: 'idle', speed: 0, visible: true, lod: 0, acc: 0, stuck: 0, wanderT: 0, greetT: 0, reactT: 0, talkingTo: null, startT: 0 };
    game.scene.add(ch.root);
    this.list.push(n); this.byId[def.id] = n;
    // talk interaction
    game.interactions.add({ id: 'npc_' + def.id, pos: () => (n.visible && n.loc === 'world' ? { x: n.pos.x, y: n.pos.y, z: n.pos.z } : n.visible && n.loc ? { x: n.pos.x, y: n.pos.y, z: n.pos.z } : null), r: 2.4, prio: 0.5,
      get loc() { return n.loc || 'world'; }, label: () => (n.visible ? `Talk to ${def.name.replace(/".*" /, '')}` : null), act: (p) => game.dialogue.open(p, n) });
    return n;
  }
  /** A new resident, mid-game (settlers). */
  add(def) {
    if (this.byId[def.id]) return this.byId[def.id];
    if (!NPC_BY_ID[def.id]) { NPCS.push(def); NPC_BY_ID[def.id] = def; }
    const n = this.spawn(def); this.rec(def.id); this.place(n, true); return n;
  }
  remove(id) {
    const n = this.byId[id]; if (n) { this.game.scene.remove(n.ch.root); this.list.splice(this.list.indexOf(n), 1); delete this.byId[id]; }
    this.game.interactions.remove('npc_' + id);
    const k = NPCS.findIndex((d) => d.id === id); if (k >= 0) NPCS.splice(k, 1); delete NPC_BY_ID[id];
  }
  rec(id) { const s = this.game.state.npcs; return s[id] || (s[id] = { friendship: [0, 0], memories: [], employer: null, mood: 0.6, chatDay: [-1, -1] }); }
  load() { for (const n of this.list) this.rec(n.id); this.placeAll(true); }
  save() { /* state is live in game.state.npcs */ }
  /** o.own: something that happened to them (not gossip); o.w ≥ 2: they'll still bring it up weeks later. */
  remember(id, text, o = {}) {
    const r = this.rec(id), m = { day: this.game.state.day, text }; if (o.own) m.own = true; if (o.w) m.w = o.w; if (o.heard) m.heard = true;
    r.memories.unshift(m); r.memories.length = Math.min(6, r.memories.length);
    if ((o.w || 0) >= 2) { const K = r.keep || (r.keep = []); K.unshift({ ...m, said: 0 }); if (K.length > 12) K.length = 12; }
  }
  /** An older memory worth bringing up again (a week or more ago, not mentioned recently). */
  keepsake(id) { const r = this.rec(id), day = this.game.state.day, K = (r.keep || []).filter((m) => day - m.day >= 7 && day - (m.saidDay || -99) >= 10); return K.length ? K[Math.floor(Math.random() * K.length)] : null; }
  rememberAll(text, filter) { for (const n of this.list) if (!filter || filter(n)) this.remember(n.id, text, { heard: true }); }
  befriend(id, slot, amt) { const r = this.rec(id), pl = this.game.players[slot]; if (amt > 0 && pl && this.game.kitchen && this.game.kitchen.has(pl, 'charm')) amt *= 2; if (amt > 0 && pl && this.game.skills && this.game.skills.has(pl, 'charm')) amt *= 1.25; if (amt > 0 && pl && this.game.skills && this.game.skills.has(pl, 'warm')) amt *= 1.1; if (amt > 0 && this.game.standing) amt *= this.game.standing.friendMult(); if (amt > 0 && this.game.projects && this.game.projects.isBuilt('gardens')) amt *= 1.1; const before = r.friendship[slot] || 0; r.friendship[slot] = clamp(before + amt, 0, 10); if (this.game.friends && amt > 0) this.game.friends.levelUp(id, slot, before, r.friendship[slot]); }
  scheduleEntry(n) {
    const h = this.game.state.hour, sch = n.def.schedule;
    const emp = this.rec(n.id).employer;
    if (emp && h >= 8 && h < 17) return [8, 'business:' + emp, 'work'];
    const ev = this.game.gatherings && this.game.gatherings.entry(n, h); if (ev) return ev; // something's on in town
    const off = this.game.workdays && this.game.workdays.entry(n, h); if (off) return off; // early closing
    const hob = this.game.habits && this.game.habits.entry(n, h); if (hob) return hob; // something they've taken up
    let cur = sch[sch.length - 1];
    for (const e of sch) if (h >= e[0]) cur = e;
    if (h < sch[0][0]) cur = sch[sch.length - 1];
    return cur;
  }
  destination(n, entry) {
    const g = this.game, [, place, act] = entry;
    if (place.startsWith('business:')) return g.economy.workSpot(place.slice(9), n);
    if (act === 'gather' && g.gatherings) return g.gatherings.dest(n);
    if (act === 'leisure' && g.workdays) return g.workdays.dest();
    if (act === 'hobby' && g.habits) { const d = g.habits.dest(n); if (d) return d; }
    const pl = g.world.places[place];
    if (!pl) return { x: 6, z: 10, loc: 'world' };
    if (act === 'sleep' && pl.door) return { x: pl.door.x, z: pl.door.z, loc: 'world', hide: true };
    if (act === 'work' && pl.building) return { x: pl.x, z: pl.z, loc: 'world', face: true };
    if (act === 'eat' && place === 'inn' && pl.door && g.state.hour >= 19 && (g.state.hour >= 21 || (this.list.indexOf(n) + g.state.day) % 3)) return { x: pl.door.x, z: pl.door.z, loc: 'world', hide: true, indoors: true }; // an evening at the inn is spent in it, not on the porch (a few have a table outside till nine)
    if (act === 'eat' && pl.building) return { x: pl.x + (n.def.id.length % 3 - 1) * 1.4, z: pl.z + 1.2, loc: 'world' };
    return { x: pl.x, z: pl.z, loc: 'world', wander: place === 'pier' ? 1 : act === 'stroll' ? 7 : 1.5, sit: act === 'sit' };
  }
  placeAll(snap) { for (const n of this.list) this.place(n, snap); }
  place(n) {
    {
      const e = this.scheduleEntry(n); const d = this.destination(n, e);
      n.inside = null; n.insideSeat = null; n.insideRole = null; n.insideSlot = null; // (not still in whoever's house they were in before)
      n.entry = e; n.dest = d; n.activity = e[2]; n.speed = 0; n.stuck = 0; n.detour = null; n.wpt = null;
      const off = (n.id.charCodeAt(0) % 5 - 2) * 0.7;
      n.pos.set(d.x + off, 0, d.z + off * 0.5); n.loc = d.loc || 'world';
      if (n.loc === 'world' && this.game.groundAt(n.pos.x, n.pos.z, 50, 'world') < 0.2) n.pos.set(d.x, 0, d.z); // (a pier is narrow)
      n.pos.y = this.game.groundAt(n.pos.x, n.pos.z, 50, n.loc);
      n.visible = !d.hide; n.ch.root.visible = n.visible;
    }
  }
  knock(p, bid) {
    const home = this.list.filter((n) => n.def.home === bid);
    const inside = home.find((n) => !n.visible);
    const g = this.game;
    // friends (Neighbour or better) who've only just got in for the night ask you in
    if (inside && g.state.hour >= 5 && g.state.hour < 12) { g.toast(p, `${firstName(inside.def)}, through the door: “${pick(Math.random, ['Mmf… five more minutes.', 'I\'m up! I\'m up. Mostly. See you in town?', 'Too early for company. Come by this evening!'])}”`); return; } // a late riser
    if (inside && g.interiors && g.interiors.canVisit(bid)) { const host = home.filter((n) => !n.visible && !n.away).sort((a, b) => (this.rec(b.id).friendship[p.slot] || 0) - (this.rec(a.id).friendship[p.slot] || 0))[0]; if (host && (this.rec(host.id).friendship[p.slot] || 0) >= 2) { g.interiors.invite(p, bid, host); return; } if (host) { g.toast(p, `${firstName(host.def)}, through the door: “${pick(Math.random, ['Oh, hello! It\'s a bit late for visitors. Say hi tomorrow?', 'Evening! Catch me in town sometime and we\'ll have a proper chat.'])}” (Get to know them a little better and they\'ll ask you in.)`); return; } }
    if (inside) { g.toast(p, `${firstName(inside.def)}: “${pick(Math.random, ['Coming! …oh, it\'s you. Come by tomorrow?', 'Sleeping! Mostly.', 'Not now, I\'m in my slippers.'])}”`); this.befriend(inside.id, p.slot, 0.1); }
    else g.toast(p, home.length ? 'No answer. Whoever lives here is out.' : 'A private residence.');
  }
  /** Send a passer-by to a business (economy calls this when trade happens). */
  sendVisitor(spot, bizId) {
    if (!spot) return;
    const c = this.list.filter((n) => n.visible && n.loc === 'world' && !this.rec(n.id).employer && !n.talkingTo && (n.activity === 'stroll' || n.activity === 'eat'));
    if (!c.length) return;
    const n = pick(Math.random, c);
    n.dest = { x: spot.x + (Math.random() - 0.5) * 4, z: spot.z + 2 + Math.random() * 2, loc: 'world', wander: 1.5 };
  }
  /** Send a resident back to whatever their schedule says (after an outing or a party). */
  resume(n, atDoor) {
    const g = this.game; n.entry = this.scheduleEntry(n); n.activity = n.entry[2]; n.dest = this.destination(n, n.entry); n.visible = true;
    if (atDoor) { const b = g.world.buildings[atDoor]; if (b) { n.loc = 'world'; n.pos.set(b.door.x + Math.sin(b.doorFace) * 1.2, g.world.height(b.door.x, b.door.z), b.door.z + Math.cos(b.doorFace) * 1.2); } }
    if (n.dest.loc && n.dest.loc !== 'world') { n.loc = n.dest.loc; n.pos.set(n.dest.x, g.groundAt(n.dest.x, n.dest.z, 10, n.loc), n.dest.z); }
    n.ch.root.visible = true;
  }
  umbrella(n, on) {
    if (!on) { holdProp(n.ch, null); n.umb = null; return; }
    const cols = ['terracotta', 'teal', 'mustard', 'coral', 'lilac', 'moss', 'midnight', 'sky'];
    const u = n.umb = createProp('umbrella', { color: cols[[...n.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % cols.length] });
    u.traverse((o) => { o.castShadow = true; });
    holdProp(n.ch, u, 'R'); u.rotation.set(2.55, 0, -0.32); // stick upright while the forearm is raised (see Animator umbrella pose)
  }
  update(dt) {
    const g = this.game, players = g.players.filter(Boolean), H = g.world.height;
    const h = g.state.hour, ways = this.ways || (this.ways = new Paths(g.world)); ways.update(dt);
    for (const n of this.list) {
      // schedule change?
      const e = this.scheduleEntry(n);
      if (n.away) { n.visible = false; n.ch.root.visible = false; if (e !== n.entry) { n.entry = e; n.activity = e[2]; } continue; }
      if ((n.companion || n.eventDest) && e !== n.entry) { n.entry = e; n.activity = e[2]; if (n.eventDest && !n.companion) { n.dest = n.eventDest; if (!n.visible) { const hb = g.world.buildings[n.def.home]; if (hb) { n.pos.set(hb.door.x, H(hb.door.x, hb.door.z), hb.door.z); n.loc = 'world'; } n.visible = true; } } }
      else if (e !== n.entry && (!n.entry || e[1] !== n.entry[1] || e[2] !== n.entry[2])) {
        n.entry = e; n.dest = this.destination(n, e); n.activity = e[2];
        if (!n.visible) { // leaving home – appear at the door
          const homeB = g.world.buildings[n.def.home]; if (homeB) { n.pos.set(homeB.door.x, H(homeB.door.x, homeB.door.z), homeB.door.z); n.loc = 'world'; }
          n.visible = true;
        }
        if (n.dest.loc && n.dest.loc !== 'world') { n.loc = n.dest.loc; n.pos.set(n.dest.x, g.groundAt(n.dest.x, n.dest.z, 10, n.loc), n.dest.z); }
        else if (n.loc !== 'world') { const bb = Object.values(g.world.buildings).find((x) => x.def.interior === n.loc) || g.world.buildings.workshop; n.loc = 'world'; n.inside = null; n.insideSeat = null; n.pos.set(bb.door.x, H(bb.door.x, bb.door.z), bb.door.z); } // out the door of the building they were in
      }
      // LOD: distance to nearest player sharing the location
      let near = Infinity, nearP = null;
      for (const p of players) { if (p.loc !== n.loc) continue; const d = Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z); if (d < near) { near = d; nearP = p; } }
      if (!g.started) near = Math.hypot(n.pos.x - g.title.cam.position.x, n.pos.z - g.title.cam.position.z);
      n.lod = near < 55 ? 0 : near < 110 ? 1 : 2;
      n.ch.root.visible = n.visible && n.lod < 2;
      // past about 28 m (or with nobody near) a resident is drawn from the lighter shapes; a camera lens can zoom, so not in photo mode
      setFar(n.ch, near > 28 && !players.some((p) => p && p.photo));
      if (!n.visible) continue;
      // movement
      const d = n.dest; let moving = false;
      if (n.waitT > 0 && !n.talkingTo && !n.chatWith) { n.waitT -= dt; n.speed = damp(n.speed, 0, 8, dt); const o = n.glanceAt; if (o && o.pos && o.loc === n.loc && !seated(n)) n.yaw = dampAngle(n.yaw, Math.atan2(o.pos.x - n.pos.x, o.pos.z - n.pos.z), 3, dt); } // their friend got pulled aside: wait politely a moment
      else if (n.chatWith && !n.talkingTo) {
        // close the gap to an easy talking distance (no calling across the square), or ease back from someone right
        // under your nose; then stand and talk
        const o = n.chatWith, dx = o.pos.x - n.pos.x, dz = o.pos.z - n.pos.z, dd = Math.hypot(dx, dz);
        const want = settled(n) ? 0 : dd > 1.8 ? 0.95 : dd < 1.05 ? -0.3 : 0;
        n.speed = damp(n.speed, Math.abs(want), 6, dt);
        if (want && dd > 0.01 && n.speed > 0.05) {
          const s = Math.sign(want) * n.speed * dt; n.pos.x += dx / dd * s; n.pos.z += dz / dd * s; moving = want > 0;
          if (n.lod < 2) g.world.col.resolve(n.pos, 0.35, n.pos.y, 1.7, n.loc);
          if (n.loc === 'world') n.pos.y = Math.max(H(n.pos.x, n.pos.z), g.world.col.topAt(n.pos.x, n.pos.z, n.pos.y + 0.5, 'world'));
        }
      }
      else if (n.talkingTo) { n.speed = 0; const p = n.talkingTo; if (!seated(n)) n.yaw = dampAngle(n.yaw, Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z), 6, dt); }
      else if (d) {
        let tx = d.x, tz = d.z;
        if (d.wander && Math.hypot(n.pos.x - d.x, n.pos.z - d.z) < d.wander + 2) {
          n.wanderT -= dt;
          if (!n.wpt || n.wanderT < 0) { n.wanderT = 6 + Math.random() * 8; const a = Math.random() * 6.28, rr = Math.random() * d.wander; n.wpt = { x: d.x + Math.cos(a) * rr, z: d.z + Math.sin(a) * rr }; if (n.loc === 'world' && g.groundAt(n.wpt.x, n.wpt.z, 50, 'world') < 0.3) { n.wpt = { x: d.x, z: d.z }; n.wanderT = 2; } } // (not into the sea)
          tx = n.wpt.x; tz = n.wpt.z;
        }
        // walk around buildings rather than into them
        n.navT = (n.navT || 0) - dt;
        if (n.navT < 0 || (n.detour && Math.hypot(n.detour.x - n.pos.x, n.detour.z - n.pos.z) < 0.9)) { n.navT = 0.6 + Math.random() * 0.3; n.detour = n.lod < 2 ? g.world.col.detour(n.pos.x, n.pos.z, tx, tz, n.loc) : null; }
        const goalDist = Math.hypot(tx - n.pos.x, tz - n.pos.z);
        // near enough to be seen: find a proper way there, corner by corner (worked out a bit at a time: until it's ready they set off the old way)
        if ((n.loc === 'world' || (n.inside && g.homelife)) && n.lod === 0 && goalDist > 0.9) {
          const ways = n.loc === 'world' ? this.ways : g.homelife.way(n.loc);
          let W = n.way; if (W && (Math.hypot(W.x - tx, W.z - tz) > 0.8 || n.stuck > 1.2)) W = n.way = null;
          if (!W && goalDist < 70 && !n.asking && ways.queue.length < 6 && (n.wayT || 0) <= g.time) { const gx = tx, gz = tz; n.asking = true; ways.ask(n.pos.x, n.pos.z, gx, gz, (f) => { n.asking = false; n.way = f ? { x: gx, z: gz, f, i: 0 } : null; n.wayT = g.time + (f ? 0.5 : 2.5); if (f) n.stuck = 0; }); }
          if (W) { while (W.i < W.f.length - 1 && Math.hypot(W.f[W.i][0] - n.pos.x, W.f[W.i][1] - n.pos.z) < 0.45) W.i++; n.detour = W.i < W.f.length - 1 ? { x: W.f[W.i][0], z: W.f[W.i][1] } : null; n.navT = 0.5; }
        } else n.way = null;
        if (n.detour && goalDist > 0.6) { tx = n.detour.x; tz = n.detour.z; }
        const dx = tx - n.pos.x, dz = tz - n.pos.z, dist = n.detour ? goalDist : Math.hypot(dx, dz);
        const spd = (SPEED[n.def.look.animationPersonality] || 1.4) * (dist > 40 && n.lod === 2 ? 3 : 1) * (n.boost || 1) * (n.boost > 1 ? 1 : n.pace || 1); // set by sim/lives.js: a spring in the step when happy, a trudge when low or late, a dash when it rains
        if (dist > 0.6) {
          moving = true;
          n.speed = damp(Number.isFinite(n.speed) && n.speed > 0 ? n.speed : 0, spd, 4, dt);
          const dyaw = Math.atan2(dx, dz);
          n.yaw = dampAngle(n.yaw, dyaw + (n.stuck > 1 ? 1.2 : 0), 6, dt);
          const ox = n.pos.x, oz = n.pos.z;
          n.pos.x += Math.sin(n.yaw) * n.speed * dt; n.pos.z += Math.cos(n.yaw) * n.speed * dt;
          if (n.lod < 2) g.world.col.resolve(n.pos, 0.35, n.pos.y, 1.7, n.loc);
          // nobody walks off the pier or into the sea
          if (n.loc === 'world' && n.lod < 2 && n.pos.y > 0.2 && H(n.pos.x, n.pos.z) < 0.05 && g.world.col.topAt(n.pos.x, n.pos.z, n.pos.y + 0.5, 'world') < 0.05) { n.pos.x = ox; n.pos.z = oz; }
          for (const p of players) if (p.loc === n.loc) { const ex = n.pos.x - p.pos.x, ez = n.pos.z - p.pos.z, ed = Math.hypot(ex, ez); if (ed < 0.75 && ed > 0.01) { n.pos.x += ex / ed * (0.75 - ed); n.pos.z += ez / ed * (0.75 - ed); } }
          const prog = Math.hypot(n.pos.x - ox, n.pos.z - oz) / Math.max(dt, 1e-4);
          n.stuck = prog < n.speed * 0.3 ? n.stuck + dt : Math.max(0, n.stuck - dt * 2);
          if (n.stuck > 3) { n.stuck = 0; n.pos.x += (Math.random() - 0.5) * 2; n.pos.z += (Math.random() - 0.5) * 2; g.world.col.resolve(n.pos, 0.35, n.pos.y, 1.7, n.loc); n.navT = 0; }
        } else {
          n.speed = damp(n.speed, 0, 8, dt);
          if (d.hide) { n.visible = false; n.ch.root.visible = false; continue; }
          if (d.face && g.world.places[n.entry[1]]) { const b = g.world.buildings[n.entry[1]]; if (b) n.yaw = dampAngle(n.yaw, b.doorFace, 3, dt); }
          if (d.faceYaw !== undefined) n.yaw = dampAngle(n.yaw, d.faceYaw, 3, dt);
        }
        const gy = H(n.pos.x, n.pos.z); // (out over the water they're on the pier, however far down the seabed is)
        n.pos.y = n.loc === 'world' ? (n.lod === 2 ? gy : Math.max(gy, g.world.col.topAt(n.pos.x, n.pos.z, (gy < 0 ? Math.max(n.pos.y, 1) : n.pos.y) + 0.5, 'world'))) : g.groundAt(n.pos.x, n.pos.z, n.pos.y + 0.5, n.loc);
      }
      // rain: residents out of doors open an umbrella (resting on the shoulder, so any pose works)
      const wantUmb = n.loc === 'world' && g.weather && g.weather.now.rain > 0.25 && n.lod < 2 && !(n.poi && n.poi.phase === 'do' && (n.poi.s.kind === 'shelter' || n.poi.s.kind === 'window')); // folded away under an awning
      if (wantUmb !== !!n.umb) this.umbrella(n, wantUmb);
      // reactions to players
      n.reactT -= dt; n.greetT -= dt;
      if (nearP && near < 6 && n.reactT < 0 && !(n.eventDest && n.eventDest.crowd)) {
        if (nearP.mode === 'vehicle' && nearP.speed > 11) { n.reactT = 6; n.anim.play('celebrate', 0.6); n.ch.face.expression = 'surprised'; this.remember(n.id, `${nearP.name} roared past me in a vehicle`); if (g.lives) g.lives.lift(n.id, -0.03, 'cars keep tearing past'); n.exprT = 1.5; g.audio.sfx('gasp', n.pos); }
        else { // whichever of you waves (or cheers) nearby gets one back, not just whoever happens to be closest
          const wv = players.find((q) => q.loc === n.loc && (q.anim.action === 'wave' || q.anim.action === 'celebrate') && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 6);
          if (wv) { n.reactT = 5; n.glanceAt = wv; if (!seated(n) && !n.talkingTo && !n.chatWith) n.yaw = dampAngle(n.yaw, Math.atan2(wv.pos.x - n.pos.x, wv.pos.z - n.pos.z), 1, 0.6); n.anim.play(wv.anim.action === 'wave' ? 'wave' : 'celebrate', 1.4); n.ch.face.expression = 'happy'; n.exprT = 1.6; }
        }
        // passing hellos, bumps and the rest live in sim/reactions.js
      }
      if (n.exprT !== undefined) { n.exprT -= dt; if (n.exprT < 0) { n.ch.face.expression = 'neutral'; n.exprT = undefined; } }
      // animate (LOD 0 every frame, LOD 1 at ~15fps)
      n.acc += dt;
      if ((n.lod === 0 && (near < 28 || n.acc > 0.03)) || (n.lod === 1 && n.acc > 0.066)) { // close: every frame; across the plaza: 30fps; further: 15fps
        const adt = n.acc; n.acc = 0;
        // seated residents stay seated while they talk; anyone else with 'sit' on their schedule stands to chat
        const sitting = !moving && (seated(n) || (n.activity === 'sit' && !n.talkingTo && !n.chatWith));
        if (n.activity === 'work' && !n.job && !moving && !n.umb && !n.anim.action && Math.random() < adt * 0.15) n.anim.play(n.def.quirks && Math.random() < 0.4 ? n.def.quirks[Math.floor(Math.random() * n.def.quirks.length)] : 'gesture', 2.5);
        // their own habits: the Mayor checks his watch, Sable scans the horizon, Kit tinkers…
        else if (!moving && !sitting && !n.job && !n.umb && !n.anim.action && !n.talkingTo && n.def.quirks && Math.random() < adt * 0.05) n.anim.play(n.def.quirks[Math.floor(Math.random() * n.def.quirks.length)], 2 + Math.random() * 1.5);
        let lookAt;
        // whoever they're talking with holds their eye, even if the other player is standing closer
        const lp = n.talkingTo && n.talkingTo.loc === n.loc ? n.talkingTo : near < 5 ? nearP : null;
        if (lp) { const a = wrapAngle(Math.atan2(lp.pos.x - n.pos.x, lp.pos.z - n.pos.z) - n.yaw); if (Math.abs(a) < (seated(n) ? 1.6 : 1.4)) lookAt = [a, -0.05]; }
        // otherwise they glance at whoever's passing (or the player who pulled their friend aside), following them
        // with their eyes as both move rather than staring at the spot where they first noticed them
        if (!lookAt && n.chatWith && seated(n)) { const o = n.chatWith, a = wrapAngle(Math.atan2(o.pos.x - n.pos.x, o.pos.z - n.pos.z) - n.yaw); if (Math.abs(a) < 1.6) lookAt = [a, -0.04]; }
        if (!lookAt && n.glanceAt && n.glanceAt.pos) { const o = n.glanceAt, a = wrapAngle(Math.atan2(o.pos.x - n.pos.x, o.pos.z - n.pos.z) - n.yaw); if (Math.abs(a) < 1.5) lookAt = [a, -0.03]; }
        n.anim.update(adt, { state: sitting ? 'bench' : 'loco', speed: moving ? n.speed : 0, grounded: true, lookAt, talking: (!!n.talkingTo && n.talkLine > 0) || !!n.chatTalk, seatY: n.eventDest && n.eventDest.sit ? 0.3 : n.job && n.job.at.seatY || (n.insideSeat ? 0.5 : 0.42), umbrella: !!n.umb, mood: n.mood });
        if (n.talkingTo) n.talkLine = Math.max(0, (n.talkLine || 0) - adt);
        n.ch.root.position.copy(n.pos); n.ch.root.rotation.y = n.yaw;
      }
    }
    this.separate();
  }
  /** Residents out walking step round each other instead of passing through. Only whoever is moving gives way, so
   *  nobody seated on a bench or standing at a counter gets nudged off their spot. */
  separate() {
    const L = this.list, R = 0.66;
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; if (!a.visible || a.lod !== 0) continue;
      for (let j = i + 1; j < L.length; j++) {
        const b = L[j]; if (!b.visible || b.lod !== 0 || b.loc !== a.loc || a.chatWith === b) continue;
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz); if (d >= R || d < 1e-4) continue;
        const am = a.speed > 0.2, bm = b.speed > 0.2; if (!am && !bm) continue;
        const push = (R - d) * (am && bm ? 0.5 : 1), ux = dx / d, uz = dz / d;
        if (am) { a.pos.x -= ux * push; a.pos.z -= uz * push; }
        if (bm) { b.pos.x += ux * push; b.pos.z += uz * push; }
      }
    }
  }
}
export { NPC_BY_ID };
