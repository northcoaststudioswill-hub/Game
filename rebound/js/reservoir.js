// THE OLD RESERVOIR: the canal district's big secret, built the way the Underground games built theirs
// ("each level will also have one major element that will open up a big new area", GameSpot on THUG2).
//   · The canal's east end has a huge outflow pipe with a rusted grate over it. A Heavy pound on the canal
//     floor in front of it knocks the grate in, and it stays open (saved).
//   · Ride through the pipe, under the street, into Reservoir No. 2: a drained concrete basin behind high
//     walls, 30 × 26 m and 4 m deep. Banks on three sides, a vert wall by the pipe mouth, a spine down the
//     middle, a valve tower with a ladder and a railing, a big water main to grind straight across the basin,
//     and a long spillway slope up to the gate.
//   · A gate at the top of the north bank opens from the inside onto the quay, and from the quay you drop
//     straight back into the canal: canal → pipe → reservoir → quay → canal is one loop (RESEARCH.md: "make a
//     tight gameplay loop, and then another").
// The basin is a hidden spot (js/spots.js), has three gaps (js/gaps.js), a City Story and a hint from Puddle.
import * as THREE from 'three';
import { toon } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const RES = { x0: 95, x1: 125, z0: -88, z1: -62, y: -4, wall: 3.2, gate: [104, 108], pipe: [-72.6, -67.4], spine: [108.5, 115.5, -75], tower: [118, -78, 1.5, 3], main: 101 };

export function buildReservoir(ctx) {
  const { B, M, cw, sign, ground } = ctx;
  const { x0, x1, z0, z1, y: fl, wall } = RES, [p0, p1] = RES.pipe, [g0, g1] = RES.gate;
  const refs = {};
  const pipes = cw.pipes || (cw.pipes = []);
  const rust = toon(0x8a4a2a), steel = toon(0x3a4250), stain = toon(0x5a6a5a);
  // the basin floor (and the pipe's floor through the wall)
  cw.pits.push({ x0, x1, z0, z1, y: fl });
  cw.pits.push({ x0: 89.9, x1: x0, z0: p0, z1: p1, y: fl });
  ground(x0, x1, z0, z1, M.canal, fl, 8);
  ground(89.9, x0, p0, p1, M.concreteDark, fl + 0.005, 4);
  // banks: north, south and east roll up to the walls; a vert wall left of the pipe mouth
  B.ramp((x0 + x1) / 2, z0 + 2.5, (x1 - x0) / 2, 2.5, fl, 0, Math.PI, M.canal, { uv: 4 });
  B.ramp((x0 + x1) / 2, z1 - 2.5, (x1 - x0) / 2, 2.5, fl, 0, 0, M.canal, { uv: 4 });
  B.ramp(x1 - 2.5, (z0 + z1) / 2, (z1 - z0) / 2 - 4.6, 2.5, fl, 0, Math.PI / 2, M.canal, { uv: 4 });
  B.ramp(x0 + 1.6, (z0 + 5 + p0) / 2, (p0 - z0 - 5) / 2, 1.6, fl, fl + 3.2, -Math.PI / 2, M.canal, { profile: 'quarter', uv: 3 });
  // the walls: high enough that nobody gets in from the street, with a gate in the north wall
  const tags = { noCling: true };
  B.aabb(x0 - 1, g0, fl, wall, z0 - 0.6, z0, M.concreteDark, { uv: 4, tags });
  B.aabb(g1, x1 + 0.6, fl, wall, z0 - 0.6, z0, M.concreteDark, { uv: 4, tags });
  B.aabb(g0, g1, 2.6, wall, z0 - 0.6, z0, M.concreteDark, { uv: 1 }); // over the gate
  B.aabb(x0 - 1, x1 + 0.6, fl, wall, z1, z1 + 0.6, M.concreteDark, { uv: 4, tags });
  B.aabb(x1, x1 + 0.6, fl, wall, z0, z1, M.concreteDark, { uv: 4, tags });
  B.aabb(x0 - 1, x0, fl, wall, z0, p0, M.concreteDark, { uv: 4, tags });
  B.aabb(x0 - 1, x0, fl, wall, p1, z1, M.concreteDark, { uv: 4, tags });
  B.aabb(89.9, x0 - 1, 0.4, 1, p0, p1, M.concreteDark, { uv: 2 }); // the canal end wall over the pipe
  B.aabb(x0 - 1, x0, 0.4, wall, p0, p1, M.concreteDark, { uv: 2 }); // and the reservoir wall over it
  B.aabb(x0 - 1, x1 + 0.6, wall, wall + 0.25, z0 - 0.7, z0 + 0.1, M.trimRed, { uv: 1, collide: false });
  // stains where the water stood
  for (const [x, z, w, d] of [[(x0 + x1) / 2, z0 + 0.02, x1 - x0, 0], [(x0 + x1) / 2, z1 - 0.02, x1 - x0, 0]]) B.add(new THREE.PlaneGeometry(w, 0.5), stain, x, -0.6, z, d === 0 && z > -75 ? Math.PI : 0);
  // the gate: a steel door that slides up once Kip is inside
  const gate = new THREE.Mesh(new THREE.BoxGeometry(g1 - g0, 2.6, 0.12), new THREE.MeshLambertMaterial({ color: 0x6a7480 }));
  gate.position.set((g0 + g1) / 2, 1.3, z0 - 0.3); ctx.scene.add(gate);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.5, 0.05), toon(0x3a4250)); s.position.set(-1.7 + i * 0.68, 0, 0.08); gate.add(s); }
  refs.gate = { m: gate, col: cw.add({ type: 'box', x: (g0 + g1) / 2, z: z0 - 0.3, y0: 0, y1: 2.6, hx: (g1 - g0) / 2, hz: 0.3, tags: {} }) };
  // the grate over the outflow pipe (the ring itself is in js/world.js)
  const grate = new THREE.Group(); grate.position.set(89.7, -1.5, -70); ctx.scene.add(grate);
  for (let k = -4; k <= 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 6), rust); b.position.z = k * 0.55; grate.add(b); }
  for (const y of [-1.6, 0, 1.6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.2), rust); b.position.y = y; grate.add(b); }
  refs.grate = { m: grate, col: cw.add({ type: 'box', x: 89.7, z: -70, y0: fl, y1: 1, hx: 0.3, hz: (p1 - p0) / 2, tags: {} }) };
  // a strip of lamps along the pipe's roof
  for (let x = 91; x < x0; x += 2) B.add(new THREE.BoxGeometry(0.8, 0.08, 0.3), ctx.hdr(0xffe6a0, 2.0), x, 0.36, -70);
  // the spine down the middle
  const [sx0, sx1, sz] = RES.spine, sh = 1.6;
  B.ramp((sx0 + sx1) / 2, sz - 1.3, (sx1 - sx0) / 2, 1.3, fl, fl + sh, 0, M.canal, { profile: 'quarter', uv: 3, coping: false });
  B.ramp((sx0 + sx1) / 2, sz + 1.3, (sx1 - sx0) / 2, 1.3, fl, fl + sh, Math.PI, M.canal, { profile: 'quarter', uv: 3, coping: false });
  B.rail([V3(sx0 + 0.2, fl + sh + 0.05, sz), V3(sx1 - 0.2, fl + sh + 0.05, sz)], { posts: false, r: 0.07, name: 'Spillway Spine', mat: M.pipe });
  // the valve tower: a ladder up the west side, a deck and a railing round the top
  const [tx, tz, tr, th] = RES.tower;
  B.cyl(tx, fl, tz, tr, th - fl, M.concreteDark, { seg: 20 });
  B.add(new THREE.CylinderGeometry(tr + 0.15, tr + 0.15, 0.2, 20), steel, tx, th + 0.1, tz);
  B.cyl(tx, th, tz, tr + 0.15, 0.2, null);
  B.rail(Array.from({ length: 20 }, (_, i) => V3(tx + Math.cos(i / 20 * Math.PI * 2) * (tr + 0.05), th + 1.0, tz + Math.sin(i / 20 * Math.PI * 2) * (tr + 0.05))), { loop: true, r: 0.05, name: 'Valve Railing', postStep: 1.6, postBase: th + 0.2 });
  B.add(new THREE.TorusGeometry(0.55, 0.07, 6, 16), toon(0xc23b30), tx, th + 0.6, tz, 0, Math.PI / 2);
  for (const o of [-0.22, 0.22]) B.add(new THREE.BoxGeometry(0.05, th - fl, 0.05), M.pipe, tx - tr - 0.08, (th + fl) / 2, tz + o);
  for (let y = fl + 0.3; y < th; y += 0.35) B.add(new THREE.BoxGeometry(0.04, 0.04, 0.48), M.pipe, tx - tr - 0.08, y, tz);
  pipes.push({ x: tx - tr - 0.12, z: tz, y0: fl, y1: th + 0.3, top: th + 0.2, nx: -1, nz: 0 });
  // the old water main: one long pipe across the basin, on legs, from the north bank to the south bank
  const mx = RES.main, my = -0.6;
  B.rail([V3(mx, my, z0 + 1.2), V3(mx, my, z1 - 1.2)], { r: 0.28, name: 'Water Main', mat: rust, postStep: 6, postBase: fl });
  // a ledge block and a little hip on the floor
  B.box(116, fl, -69.5, 5, 0.6, 1.4, M.concrete, { uv: 2 });
  cw.addRail([V3(113.6, fl + 0.62, -68.85), V3(118.4, fl + 0.62, -68.85)], { name: 'Ledge' });
  cw.addRail([V3(113.6, fl + 0.62, -70.15), V3(118.4, fl + 0.62, -70.15)], { name: 'Ledge' });
  B.ramp(112, -81, 2.0, 0.9, fl, fl + 0.7, Math.PI / 2, M.ply, { uv: 1 });
  // the spillway: a long gentle slope from the basin floor up to the gate (the way out, and a way to drop in)
  B.ramp((g0 + g1) / 2, z0 + 6, (g1 - g0) / 2 + 0.4, 6, fl, 0, Math.PI, M.concrete, { uv: 3 });
  for (const sx of [g0 - 0.45, g1 + 0.45]) B.rail([V3(sx, -3.2, z0 + 11.6), V3(sx, 0.75, z0 + 0.3)], { r: 0.05, name: 'Spillway Rail', postStep: 2.5, mat: M.pipe });
  // signs: the board's name inside, a warning outside on the quay
  sign('SCRAP CITY WATER BOARD · RESERVOIR No. 2', '#1d3a4a', '#e8d8b0', 114, 1.6, z0 + 0.02, 10, 0.8, 0, false);
  sign('DANGER · DEEP WATER · KEEP OUT', '#f4f1ea', '#c23b30', 116, 1.6, z0 - 0.62, 7, 0.7, Math.PI, false);
  sign('NOT DEEP. NOT WATER.', '#1a1030', '#3ff2d6', (x0 + x1) / 2 + 4, -2.6, z1 - 0.02, 6, 0.6, Math.PI, true);
  cw.reservoir = refs;
  return refs;
}

export class Reservoir {
  constructor(game) {
    this.g = game; this.s = { open: false, gate: false };
    this.refs = game.world.reservoir || {};
  }
  get inside() { const p = this.g.player.pos; return p.x > RES.x0 && p.x < RES.x1 && p.z > RES.z0 && p.z < RES.z1 && p.y < 0.5; }
  // a Heavy pound on the canal floor in front of the grate knocks it in
  impact(pos, kind) {
    if (this.s.open || kind !== 'meteor') return;
    if (pos.x > 83 && pos.x < 90 && Math.abs(pos.z + 70) < 4 && pos.y < -2) this.open(true);
  }
  open(fx) {
    this.s.open = true; const r = this.refs.grate; if (!r) return;
    r.col.enabled = false;
    if (fx) {
      const g = this.g; r.m.userData.fall = 0;
      g.fx?.burst?.(V3(89.5, -2, -70), [0x8a4a2a, 0xc8a070, 0x5a4a40], 40, 8); g.audio?.smash?.(); g.fx?.addShake?.(0.8); g.input?.rumble?.(0.8, 0.8, 400);
      g.hud.toast('CLANG! The grate goes in. There\'s a tunnel behind it...', 'good'); g.save?.();
    } else r.m.visible = false;
    const hole = this.g.world.pipeHole; if (hole) hole.visible = false;
  }
  openGate(fx) {
    this.s.gate = true; const r = this.refs.gate; if (!r) return;
    r.col.enabled = false; r.m.position.y = 2.5; r.m.scale.y = 0.06;
    if (fx) { this.g.hud.toast('The reservoir gate slides open onto the quay.'); this.g.audio?.tone?.(180, 120, 0.4, 'sawtooth', 0.04); }
  }
  update(dt) {
    const r = this.refs.grate;
    // the grate topples into the pipe
    if (r?.m.userData.fall !== undefined && r.m.visible) {
      const f = (r.m.userData.fall += dt);
      r.m.rotation.z = -Math.min(Math.PI / 2, f * f * 6); r.m.position.x = 89.7 + Math.min(2, f * 4); r.m.position.y = -1.5 - Math.min(2.4, f * f * 8);
      if (f > 1.2) r.m.visible = false;
    }
    if (!this.s.gate && this.inside) this.openGate(true);
  }
  serialize() { return { ...this.s }; }
  load(s) {
    this.s = { open: !!s?.open, gate: !!s?.gate };
    const r = this.refs;
    if (r.grate) { r.grate.col.enabled = !this.s.open; r.grate.m.visible = !this.s.open; delete r.grate.m.userData.fall; r.grate.m.rotation.z = 0; r.grate.m.position.set(89.7, -1.5, -70); }
    if (this.g.world.pipeHole) this.g.world.pipeHole.visible = !this.s.open;
    if (r.gate) { if (this.s.gate) this.openGate(false); else { r.gate.col.enabled = true; r.gate.m.position.y = 1.3; r.gate.m.scale.y = 1; } }
  }
}
