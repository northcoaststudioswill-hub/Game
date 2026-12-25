/**
 * Rooms to go into: the tavern, the Mender, and Ilse's own (one file each; what can be read and done
 * in them is in lines.js).
 *
 * A room is a place a kilometre off (space.js), so "indoors" is nothing but a position: `G.room` follows
 * from where the player stands, whoever put her there, and people walk in and out by the paths the
 * district gives them. This file is what ties that together:
 *   doors       the short fade at a door, for the player
 *   who's in    the evening at the tavern, the rainy refuge, Fen at work, and people resting in the cots
 *   lead, gap   where to point, and how far it is, when something is on the other side of a door
 *   dress       after the sky has been set for the plaza: photograph it for the windows, then light the
 *               room with the same handful of lights, so no shader ever has to be rebuilt
 */
import * as THREE from 'three';
import { lookAt, setRGB, set4, SHARED, LOOK } from '../look.js';
import { shared } from '../city/surfaces.js';

import { LETTERS } from '../script.js';
import { activityAt } from '../schedule.js';
import { View } from './window.js';
import { FAR } from './space.js';
import { LAMP } from './parts.js';
import { Tavern } from './tavern.js';
import { Mender } from './mender.js';
import { Attic } from './attic.js';
import { Doings } from './lines.js';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const REST = 3; // hours someone the Mender's people carried in stays in a cot
const fresh = () => ({ ward: [], visits: {}, drawers: 0, drawerDay: 0, drinkDay: 0, bet: null, letters: [] });
const col = new THREE.Color(), col2 = new THREE.Color(), fwd = new THREE.Vector3();

export class Rooms {
  constructor(G) {
    this.G = G; this.S = fresh(); this.trans = null; this.frame = 0; this.shown = null; this.warm = 0;
    this.view = new View(G.renderer, G.post.float);
    this.list = [new Tavern(G, this.view), new Mender(G, this.view), new Attic(G, this.view)];
    for (const r of this.list) { this[r.id] = r; G.scene.add(r.group); }
    G.world.rooms = this.list.map((r) => r.space);
    this.doings = new Doings(this);
    this.veil = document.createElement('div'); this.veil.style.cssText = 'position:fixed;inset:0;background:#0b141c;opacity:0;pointer-events:none;z-index:6;transition:opacity .24s'; document.body.append(this.veil);
    this._env(G);
    G.room = null; G.lead = (p) => this.lead(p); G.gap = (a, b) => this.gap(a, b);
  }
  /** A stand-in for the walls, for brass and porcelain to reflect. */
  _env(G) {
    const s = new THREE.Scene(), B = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.BackSide, fog: false, toneMapped: false });
    const box = new THREE.Mesh(new THREE.BoxGeometry(12, 4, 9), [B('#8a7050', 0.8), B('#7d6547', 0.8), B('#7a6446', 0.7), B('#3a281c', 0.9), B('#8f8a80', 0.9), B('#6d5238', 0.8)]); box.position.y = 0.6; s.add(box);
    for (const [x, y, z, w, h, c, k] of [[-3, 0.6, 4.3, 2, 1.6, '#c8d6e6', 2.2], [3, 0.6, 4.3, 2, 1.6, '#c8d6e6', 2.2], [0, 1.6, 0, 0.5, 0.4, '#ffbe74', 14], [4, 1.2, -1, 0.4, 0.4, '#ffbe74', 11], [-4, 1.4, -1, 0.4, 0.4, '#ffbe74', 11], [1.5, -0.6, -4, 1.2, 0.8, '#ff8a3c', 5]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false, toneMapped: false })); m.position.set(x, y, z); s.add(m); }
    this.envScene = s; this.env = null;
  }

  /* ------------------------------------------------------------ where things are */

  of(p) { return p && p.x > FAR / 2 ? this.list.find((r) => Math.abs(p.z - r.space.o.z) < 100) || null : null; }
  /** Where to send someone looking for a point: itself, or the door between. */
  lead(p) {
    const a = this.of(this.G.player.pos), b = this.of(p); if (a === b) return p;
    return a ? (a.hall ? a.way : a.space.inner) : b.space.outside;
  }
  /** Walking distance across a door, roughly; as the crow flies on one side of it. */
  gap(a, b) {
    const A = this.of(a), B = this.of(b), d = (p, q) => Math.hypot(p.x - q.x, p.z - q.z); if (A === B) return d(a, b);
    return (A ? d(a, A.space.inner) + 2 : 0) + d(A ? A.space.outside : a, B ? B.space.outside : b) + (B ? d(b, B.space.inner) + 2 : 0);
  }
  /** The picture is of the plaza while the title is up. */
  get current() { return this.peek !== undefined ? this.peek : this.G.ui?.menu?.title ? null : this.of(this.G.player.pos); } // peek: a menu's picture is of somewhere else (ui/stage.js)

  /* ------------------------------------------------------------ the player's way in and out */

  go(room, into) {
    const G = this.G, P = G.player; if (this.trans || G.fadeTo) return;
    const S = room.space, D = S.house, hold = () => {}, goal = into ? D.inside : S.porch;
    this.trans = { t: 0, goal, hold }; G.fadeTo = hold; P.state = 'door'; P.moving = 0;
    (into ? D : S.door).want = 1; (into ? D : S.door).hold = 2; P.body.yaw = Math.atan2(goal.x - P.pos.x, goal.z - P.pos.z); P.body.play('walk', { fade: 0.15 });
    this.veil.style.opacity = 1;
    G.later(290, () => {
      if (into) this.put(room); else { const o = S.outside; D.want = 1; D.hold = 0.5; this._step(D); }
      P.body.play('idle', { fade: 0 }); this._done(); if (P.state === 'door') P.state = 'free';
      G.save();
    });
  }
  /** Out on the stones: a couple of steps from the door, turned whichever way has room behind for the camera and nothing standing in the view. */
  _step(D) {
    const G = this.G, W = G.world, P = G.player.body, o = D.outside, out = D.yaw + Math.PI, eye = this._eye ||= new THREE.Vector3(); let best = null;
    for (const dist of [1.5, 2.2, 2.9]) for (const side of [0, -0.9, 0.9]) for (const turn of [0, 0.45, -0.45, 0.85, -0.85, 1.15, -1.15]) {
      const p = o.clone(); p.x += Math.sin(out) * dist + Math.cos(out) * side; p.z += Math.cos(out) * dist - Math.sin(out) * side; const at = p.clone(); W.resolve(p, 0.4);
      const yaw = out + turn, fx = Math.sin(yaw), fz = Math.cos(yaw), back = W.rayLimit(eye.copy(p).setY(1.45), -fx * 0.97, 0.23, -fz * 0.97, 4.6, 0.32); let bad = p.distanceTo(at) * 2 + Math.abs(turn) * 0.35 + Math.abs(side) * 0.3 - back * 0.9 + Math.max(0, 2.3 - Math.hypot(p.x - fx * back - D.stand.x, p.z - fz * back - D.stand.z)) * 4; // clear of the lanterns by the door
      for (const q of W.obstacles) { const x = q.x - p.x, z = q.z - p.z, t = x * fx + z * fz, off = Math.abs(x * fz - z * fx) - q.r; if (q.r > 3) continue; if (t > 0 && t < 9 && off < 0.5) bad += (q.bench ? 0.3 : 1.6) * (1 - t / 11) * (q.r > 1 ? 1.8 : 1); if (t < 0.3 && t > -back - 0.3 && off < 0.45) bad += q.bench ? 0.2 : 2.2; }
      for (const c of G.citizens) if (c.awake) { const x = c.pos.x - p.x, z = c.pos.z - p.z; if (Math.hypot(x, z) < 1) bad += 2; const t = x * fx + z * fz; if (t < 0 && t > -back && Math.abs(x * fz - z * fx) < 0.6) bad += 1; }
      if (!best || bad < best.bad) best = { bad, p, yaw };
    }
    P.pos.copy(best.p).setY(0); P.yaw = best.yaw; this._look(best.yaw);
  }
  enter(id) { this.go(this[id], true); }
  leave() { const r = this.of(this.G.player.pos); if (r) this.go(r, false); }
  _done() { if (this.trans && this.G.fadeTo === this.trans.hold) this.G.fadeTo = null; this.trans = null; setTimeout(() => (this.veil.style.opacity = 0), 60); }
  _look(yaw) { const c = this.G.cam; c.yaw = yaw + Math.PI; c.cur = null; c.curDist = undefined; c.idle = 9; }
  /** Stand the player just inside a room. */
  put(room) { const P = this.G.player, S = room.space; P.body.pos.copy(S.inner); P.body.yaw = S.inYaw; S.door.want = 1; S.door.open = 1; S.door.hold = 0.5; this._look(S.inYaw); }
  /** Morning, beside her bed. */
  wake() { const P = this.G.player, S = this.home.space; P.body.pos.copy(S.p(-0.75, -1.0)); P.body.yaw = 0.5; this._look(0.35); }

  /* ------------------------------------------------------------ who is in */

  /** A schedule entry that belongs indoors, or null. Asked after everything the story wants. */
  override(c, hour) {
    const G = this.G; if (this.S.ward.some((w) => w.id === c.dna.id && w.day === G.day && hour >= w.from && hour < w.from + REST)) return 'ward';
    if (!G.projects?.menderOpen) return null;
    const k = G.campaign.key(c); if (k === 'fen' && hour >= 13 && hour < 20.4) return hour < 16 || hour > 17 ? 'stand:mendbench:work' : 'seat:mendseat';
    // a morning surgery, and a short one after dinner: whoever's joints are bad today
    if (((hour >= 9.4 && hour < 11.4) || (hour >= 14 && hour < 15.2)) && !['fen', 'brann'].includes(k) && ((c.dna.seed * 13 + G.day * 7) >>> 0) % 5 === 0 && /^(seat:bench|wander|social$)/.test(activityAt(c.schedule, hour, c.offset))) return 'seat:mendseat';
    if (k === 'quill' && hour >= 15.2 && hour < 17.4) return 'seat:mendseat';
    return null;
  }
  get cots() { return this.G.world.stations.filter((s) => s.group === 'cot'); }
  /** The Mender's people have carried someone in. False if every cot is taken. */
  admit(c) { const G = this.G, S = this.S; S.ward = S.ward.filter((w) => w.day === G.day || w.day > G.day - 8).slice(-24); if (S.ward.filter((w) => w.day === G.day && G.hour < w.from + REST).length + G.events.carried.filter((e) => e.ward).length >= 3) return false; S.ward.push({ id: c.dna.id, day: G.day, from: G.hour }); return true; }
  /** Where someone goes for an activity, or undefined to leave it to the plaza. */
  target(c, act) {
    if (act.kind === 'ward') { const s = this.cots.find((q) => !q.occupant || q.occupant === c); return s ? { station: s } : { point: this.mender.space.p(1.9, 2.4) }; }
    if (act.kind !== 'social' || act.group !== 'tavern') return undefined;
    const G = this.G, T = this.tavern, h = ((c.dna.seed * 31 + G.day * 17) >>> 0) % 10, held = this._held(), free = (s) => !s.occupant && !held.has(s);
    if (h < 1 && !G.weather.raining && G.day < 84 && G.weather.snow < 0.1) return undefined; // a few always stand about outside
    const seats = () => { const l = T.stations.filter((s) => s.group === 'slackseat' && free(s)).map((s) => [s, (s.gather.slots.some((q) => q.occupant) ? 0 : 1) + c.rng.next() * 1.3]).sort((a, b) => a[1] - b[1]); return l[0] && { station: l[0][0] }; };
    const bar = () => { const l = T.stations.filter((s) => s.group === 'slackbar' && free(s)); return l.length && { station: l[Math.floor(c.rng.next() * l.length)] }; };
    const ring = () => { for (const g of T.rings) { const s = g.slots.find((q) => !q.occupant); if (s) return { slot: s, gather: g }; } return undefined; };
    return (h < 5 ? seats() || bar() : h < 7 ? bar() || seats() : ring() || seats()) || ring() || undefined;
  }
  /** Places a scene that is open today has asked for: nobody else sits there. */
  _held() { const C = this.G.campaign, out = new Set(); for (const b of C._staged()) for (const id of [b.spot, ...Object.values(b.cast || {}), ...Object.values(b.stage || {})]) { const s = typeof id === 'string' && this.spot(id); if (s) out.add(s); } return out; }
  /** 'slack:n' and 'ward:n' in script.js: places indoors. */
  spot(id) { const [name, n = 0] = id.split(':'), r = { slack: this.tavern, ward: this.mender }[name]; return r ? r.spots[+n % r.spots.length] : null; }

  /* ------------------------------------------------------------ letters */

  /** Tonight's letter is still on the step. */
  waiting() { const G = this.G; return G.day < 100 && (G.hour >= 15 || G.campaign.dayDone) && LETTERS[G.day] && !this.S.letters.some((l) => l.d === G.day); }
  /** Take the letter in: it is read once, and then it goes up on the wall. Returns [from, text] or null. */
  letter(early = false) {
    const G = this.G; if (!this.waiting() && !(early && G.day < 100 && LETTERS[G.day] && !this.S.letters.some((l) => l.d === G.day))) return null;
    let L = LETTERS[G.day](G.campaign.S, G.campaign);
    if (G.citizens.some((c) => c.stopped && c.name === L[0])) L = ['nobody', 'There’s nothing under the door tonight. You look twice.'];
    this.S.letters.push({ d: G.day, from: L[0], text: L[1] }); return L;
  }
  letters() {
    const G = this.G, C = G.campaign, have = this.S.letters.filter((l) => l.d <= G.day);
    // a game from before there was a wall: what those evenings brought, as near as can be told now
    const old = Object.keys(LETTERS).map(Number).filter((d) => d < G.day && !have.some((l) => l.d === d) && (C.S.done.keep || C.S.missed.keep)).map((d) => { const [from, text] = LETTERS[d](C.S, C); return { d, from, text }; });
    return [...have, ...old].sort((a, b) => a.d - b.d);
  }

  /* ------------------------------------------------------------ every frame */

  options(c, ui) { return this.doings.options(c, ui); }
  interactables(offer, score) {
    const G = this.G, here = this.of(G.player.pos);
    if (here?.hall) return; // (tower/index.js has its own)
    if (here) { offer(score(here.space.sill, 1.7) + 0.15, { label: here.id === 'home' ? 'Go down to the street' : 'Go outside', act: () => this.leave() }); this.doings.interactables(here, offer, score); return; }
    if (G.action.lamprun.run) return; // not with a flame in her hand
    const shut = G.campaign.nightIn && G.hour >= 19; // everybody’s in, and the door’s locked (sides/evenings.js)
    for (const r of this.list) if (!r.hall && (!shut || r.id === 'home')) offer(score(r.space.house.stand, 1.6) + 0.22, { label: r.id === 'home' ? 'Go up to your room' : `Go into ${r.name}`, act: () => this.go(r, true) });
  }

  /** Whose walls are standing: a room's, or (null) the city's. */
  swap(r) { const G = this.G; if (r === this.shown) return; this.shown = r; for (const q of this.list) q.group.visible = q === r; G.world.group.visible = !r; this.view.u.uOn.value = 0; this._shot = -99; if (r) { r.parts.key = null; r.refresh(); } else this._out(); }
  update(dt, ctx) {
    const G = this.G, P = G.player, r = this.current; this.frame++;
    G.room = r ? (G.room?.id === r.id ? G.room : { id: r.id, name: r.name }) : null;
    this.swap(r);
    if (this.trans && P.state === 'door') { const g = this.trans.goal, dx = g.x - P.pos.x, dz = g.z - P.pos.z, d = Math.hypot(dx, dz); if (d > 0.05) { const k = Math.min(d, dt * 1.35); P.body.pos.x += (dx / d) * k; P.body.pos.z += (dz / d) * k; } }
    for (const q of this.list) if (q === r || q.space.door.hold > 0) q.update(dt);
    if (r && this.frame % 20 === 0) r.refresh();
    // sitting down on the bed is asking about the night
    if (P.state === 'seated' && P.seat?.group === 'bed') { if (!this._sat && !G.dialog && !G.fadeTo) { this._sat = true; G.bed(); } } else if (P.state === 'free') this._sat = false;
    this.doings.update(dt);
  }
  /** The plaza is worth keeping in motion: outdoors, or while its picture is being taken. */
  get outdoors() { return !this.shown || (this.view.u.uOn.value > 0 && this.frame % 2 === 0); }
  /** Where the sky should think we are. */
  focus(p) { const r = this.of(p); return r ? r.space.outside : p; }

  /** Where something on the plaza is heard from: as far off, and the same way, as from this door. */
  heard(p) { const r = this.shown; if (!r) return p; const o = r.space.outside, q = this.G.player.pos; return (this._ear ||= new THREE.Vector3()).set(q.x + p.x - o.x, 0, q.z + p.z - o.z); }

  /** After the sky, the air and the weather have been set for outdoors. */
  dress(camera, { hour, reserve, day }) {
    const G = this.G, r = this.shown, sky = G.sky, S = SHARED; if (!r) return;
    camera.getWorldDirection(fwd);
    const looks = fwd.z > -0.55;
    if (G.post.active && looks) { const every = G.quality === 'high' ? r.view.every : 90; if (this.frame - this._shot >= every || !this.view.u.uOn.value) { this._shot = this.frame; this._photograph(r); } } else if (!G.post.active) this.view.u.uOn.value = 0;
    { const v = r.view, u = this.view.u, tilt = v.tilt ?? -0.05; u.uWide.value = v.wide || 1; u.uO.value.copy(r.space.o); u.uO.value.y = v.up ?? v.at[1]; u.uO.value.z += r.def.Z + v.at[2]; u.uTilt.value.set(Math.cos(tilt), Math.sin(tilt)); }
    // what falls and floats belongs outside
    const W = G.weather, A = G.air; for (const m of [W.rain, W.splash, W.flakes, W.lgroup, A.leaves, A.motes, A.smoke, sky.dome]) m.visible = false;
    r.cull(camera.position, fwd);

    const L = lookAt(hour), dull = 1 - 0.45 * Math.max(G.weather.level, G.weather.look.overcast * 0.8), out = clamp01((L.sky * (1 - sky.night * 0.92) - 0.05) * 1.05) * dull;
    const m = r.mood({ hour, day: out, dark: sky.night, reserve, date: day }), t = performance.now() / 1000, flick = 0.86 + 0.09 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7) + 0.05 * Math.sin(t * 4.3);
    sky.sun.intensity = 0; sky.sun.shadow.autoUpdate = false; sky.sun.shadow.needsUpdate = false;
    sky.hemi.color.set(m.hemi[0]); sky.hemi.groundColor.set(m.hemi[1]); sky.hemi.intensity = m.hemi[2];
    const lamps = [G.world.heart.light, ...sky.lampLights]; if (!this._was) { const h = lamps[0]; this._was = { p: h.position.clone(), d: h.distance, k: h.decay, near: h.shadow.camera.near, reach: LOOK.lamp.reach }; }
    lamps.forEach((l, i) => { const q = m.lights[i]; if (!q) { l.intensity = 0; return; } l.position.set(r.space.o.x + q.p[0], q.p[1], r.space.o.z + q.p[2]); if (q.c === 'day') l.color.copy(L.haze).lerp(L.light, 0.35); else l.color.set(q.c); l.intensity = q.i * (q.flick ? flick : 1); l.distance = q.r; l.decay = 1.7; });
    if (lamps[0].castShadow && sky.heartShadows) { const s = lamps[0].shadow; s.camera.near = 0.15; s.intensity = 0.8; s.autoUpdate = false; s.needsUpdate = this.frame % 2 === 0 || !s.map; }
    // reflections, air and grade of an inside
    if (!this.env || this.env.gone) { this.env = sky.pmrem.fromScene(this.envScene, 0.02, 0.1, 50); sky._envStep = -1; sky._envHour = undefined; }
    G.scene.environment = this.env.texture; G.scene.environmentIntensity = m.env;
    S.uHazeA.value.w = 0; S.uHazeC.value.w = 1.25; set4(S.uSurface.value, 0, 0, t % 1000, 0);
    const fail = S.uGradeC.value.x; setRGB(S.uGradeA.value, col.setRGB(0.97, 0.985, 1.06), 1, 1.04 - 0.22 * fail); setRGB(S.uGradeB.value, col.setRGB(1.0, 0.975, 0.925), 1, 1.07);
    const outside = sky.exposure; sky.exposure = G.renderer.toneMappingExposure = m.exposure;
    // the shared lamp slot, the panes, the daylight on the floor
    shared.uGlow.value[LAMP] = m.glow * (reserve < 0.25 ? 0.9 + 0.1 * Math.sin(t * 7) : 1);
    const u = this.view.u; u.uGain.value = u.uOn.value ? (outside / m.exposure) * (1.25 + 0.3 * out) : 1.0 + 1.0 * sky.night; col2.copy(L.zenith).lerp(L.haze, 0.4).multiplyScalar(L.sky * dull); u.uSky.value.copy(col2); u.uLow.value.copy(L.haze).lerp(L.glow, 0.35).multiplyScalar(L.sky * dull); u.uTown.value = sky.night * 0.8; u.uSnow.value = G.weather.snow;
    const sunny = out * (1 - G.weather.look.overcast) * clamp01(0.35 + 0.65 * Math.max(0, sky.sunDir.x * Math.sin(r.space.house.yaw + Math.PI) + sky.sunDir.z * Math.cos(r.space.house.yaw + Math.PI) + 0.2)); this.view.beam.uniforms.uCol.value.copy(L.light).multiplyScalar(0.42 * sunny * m.beam); if (r.beam) r.beam.userData.off = sunny < 0.02;
    if (r.flames) { r.flames.material.uniforms.uHeat.value = m.fire; r.flames.material.uniforms.uT.value = t % 600; }
  }
  /** A picture of the plaza as it is now, from this room's window. */
  _photograph(r) {
    const G = this.G, D = r.space.house, yaw = D.yaw + Math.PI, v = r.view, w = G.world.group, hide = [r.group, G.courier.group, G.errands.group, G.stories.group, G.projects.group, G.ui.hud.goal, G.action.rescue.mark].filter(Boolean), was = hide.map((o) => o.visible);
    this._at ||= new THREE.Vector3(); const f = D.building.pos; this._at.set(f.x + Math.sin(yaw) * v.at[2], v.at[1], f.z + Math.cos(yaw) * v.at[2]);
    hide.forEach((o) => (o.visible = false)); w.visible = true; for (const o of [G.sky.dome, G.air.leaves, G.air.motes, G.air.smoke, G.weather.lgroup]) o.visible = true;
    this._restore(); for (const l of [G.world.heart.light, ...G.sky.lampLights, G.sky.dome, G.sky.sun]) l.updateMatrixWorld();
    const env = G.scene.environment; if (G.sky.env) G.scene.environment = G.sky.env.texture;
    this.view.take(G.renderer, G.scene, this._at, yaw, v.tilt); G.scene.environment = env;
    w.visible = false; hide.forEach((o, i) => (o.visible = was[i]));
  }
  /** Give the lights back to the plaza. */
  _restore() { const s = this._was; if (!s) return; const h = this.G.world.heart.light; h.position.copy(s.p); h.distance = s.d; h.decay = s.k; h.shadow.camera.near = s.near; for (const l of this.G.sky.lampLights) { l.distance = LOOK.lamp.reach; l.decay = LOOK.lamp.decay; l.color.set(LOOK.lamp.color); } }
  _out() { const G = this.G; this._restore(); if (G.sky.env) G.scene.environment = G.sky.env.texture; G.sky.dome.visible = true; for (const m of [G.air.leaves, G.air.motes, G.air.smoke, G.weather.lgroup]) m.visible = true; const h = G.world.heart.light; if (h.shadow) h.shadow.needsUpdate = true; G.sky.relight(); }
  /** Send every room's walls and furniture to the graphics card, one room a call, so the first door doesn't stall. Returns the undo. */
  show(i) { const r = this.list[i]; if (!r || r === this.shown) return null; const list = []; r.group.traverse((m) => { if (m.isMesh) { list.push([m, m.visible, m.frustumCulled]); m.visible = true; m.frustumCulled = false; } }); r.group.visible = true; return () => { r.group.visible = r === this.shown; for (const [m, v, f] of list) { m.visible = v; m.frustumCulled = f; } }; }

  /* ------------------------------------------------------------ the rest of the game */

  /** A new day, a jump, a new game: nobody is half way through a door. */
  settle() { if (this.trans) this._done(); this.veil.style.opacity = 0; this._sat = false; this.doings.cancel(); for (const r of this.list) { r.space.door.hold = r.space.door.want = 0; } }
  save() { return this.S; }
  load(s) { this.S = { ...fresh(), ...(s ? JSON.parse(JSON.stringify(s)) : {}) }; }
  reset() { this.S = fresh(); }
}
