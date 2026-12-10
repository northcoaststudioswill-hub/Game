// SCRAP CITY — handcrafted vertical slice. Every structure is a route:
// plaza → stairs & handrails → terrace → fire escape → rooftops & pipe rails
// → drainage canal skatepark; west to the Gutterglow Galleria; east to the
// construction tower; south to the Clank junkyard and the Playground lot.
import * as THREE from 'three';
import { Builder, mergeGeos, bakeGroup } from './builder.js';
import * as TX from './textures.js';
import { world as wmat, toon } from './materials.js';
import { rng } from './util.js';
import { buildPier } from './pier.js';
import { buildCanyon } from './canyon.js';
import { buildHill } from './hill.js';
import { buildYard } from './yard.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildWorld(scene, cw, opts = {}) {
  const B = new Builder(scene, cw);
  const r = rng(77);
  const M = {
    asphalt: wmat(TX.get('asphalt')), concrete: wmat(TX.get('concrete')), concreteDark: wmat(TX.get('concrete'), 0x9a96a0),
    brick: wmat(TX.get('brick')), f1: wmat(TX.get('facade')), f2: wmat(TX.get('facade2')), f3: wmat(TX.get('facade3')), f4: wmat(TX.get('facade4')),
    metal: wmat(TX.get('metal')), rust: wmat(TX.get('rust')), wood: wmat(TX.get('wood')), ply: wmat(TX.get('plywood')),
    dirt: wmat(TX.get('dirt')), tile: wmat(TX.get('tile')), hazard: wmat(TX.get('hazard')), canal: wmat(TX.get('canal')),
    grass: wmat(TX.get('grass')), car: wmat(TX.get('car')), roof: wmat(TX.get('asphalt'), 0x8a8088),
    pool: wmat(TX.get('concrete'), 0x9fdcef), poolDeep: wmat(TX.get('concrete'), 0x6fb8d8),
    trimRed: toon(0xb8433a), trimTeal: toon(0x2f8a8a), trimCream: toon(0xe8d8b0), dark: toon(0x2a2530), yellow: toon(0xf2c230),
    pipe: toon(0x9aa3ad), pipeRust: toon(0xb5652e), white: toon(0xf4f1ea), neonPink: new THREE.MeshBasicMaterial({ color: 0xff4fa3 }),
    neonTeal: new THREE.MeshBasicMaterial({ color: 0x3ff2d6 }), neonYel: new THREE.MeshBasicMaterial({ color: 0xffd23f }),
    glass: new THREE.MeshLambertMaterial({ color: 0x8fd0e8, transparent: true, opacity: 0.35 }),
    water: null, lamp: new THREE.MeshBasicMaterial({ color: 0xfff0b0 }),
  };
  B.railMat = M.pipe;
  const decals = new THREE.Group(); scene.add(decals);
  const addDecal = (tex, x, y, z, w, h, yaw = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, y, z); m.rotation.set(rx, yaw, 0, 'YXZ'); decals.add(m); return m;
  };
  const sign = (text, bg, fg, x, y, z, w, h, yaw = 0, glow = false) => {
    const t = TX.signTexture(text, bg, fg, 512, Math.round(512 * h / w));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshLambertMaterial({ map: t }));
    m.position.set(x, y, z); m.rotation.y = yaw; decals.add(m); return m;
  };

  // ------------------------------------------------------------ ground
  const groundGeo = new THREE.PlaneGeometry(300, 300, 1, 1); groundGeo.rotateX(-Math.PI / 2);
  const guv = groundGeo.attributes.uv; for (let i = 0; i < guv.count; i++) guv.setXY(i, guv.getX(i) * 300 / 6, guv.getY(i) * 300 / 6);
  // carve: ground sits as separate patches around the canal pit
  const ground = (x0, x1, z0, z1, mat, y = 0, s = 6) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
    const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x1 - x0) / s, u.getY(i) * (z1 - z0) / s);
    B.add(g, mat, (x0 + x1) / 2, y, (z0 + z1) / 2);
  };
  // the main street patch, carved around the Deep End pool (x 82..102, z 70..94)
  // ...and around the Spillway ditch along the south edge (x -50..70, z 106..120)
  ground(-150, 82, -62, 106, M.asphalt); ground(-150, -50, 106, 120, M.asphalt); ground(70, 82, 106, 120, M.asphalt); ground(-150, 82, 120, 150, M.asphalt);
  ground(102, 150, -62, 150, M.asphalt);
  ground(82, 102, -62, 70, M.asphalt); ground(82, 102, 94, 150, M.asphalt);
  ground(-150, 150, -150, -78, M.asphalt);
  ground(-150, -90, -78, -62, M.asphalt); ground(90, 150, -78, -62, M.asphalt);
  // plaza paving
  ground(-30, 30, -26, 30, M.concrete, 0.01, 4);
  ground(-58, -30, -30, 40, M.concrete, 0.008, 5);
  // painted road lines
  for (let x = -120; x < 120; x += 8) B.add(new THREE.PlaneGeometry(3, 0.25).rotateX(-Math.PI / 2), M.white, x, 0.015, -56);
  cw.pits.push({ x0: -90, x1: 90, z0: -78, z1: -62, y: -4 });
  // world bounds
  for (const [x, z, w, d] of [[0, -128, 260, 4], [0, 128, 260, 4], [-128, 0, 4, 222], [-128, 127.5, 4, 17], [-128, -124.5, 4, 11]]) B.box(x, -5, z, w, 40, d, null, { tags: { noCam: true } }); // west bound has gaps at z -119..-111 (Mission Hill tunnel) and z 111..119 (Junction Yard tunnel)
  for (const [z0, z1] of [[-130, -119], [-111, 111], [119, 130]]) B.aabb(126, 130, -5, 35, z0, z1, null, { tags: { noCam: true } }); // east bound, open for the two tunnels

  // ------------------------------------------------------------ plaza
  // dry fountain with the fallen mascot head
  B.cyl(0, 0, 4, 6, 0.7, M.concreteDark, { seg: 40 });
  B.add(new THREE.CylinderGeometry(5.4, 5.4, 0.05, 40), M.dirt, 0, 0.71, 4);
  B.rail(Array.from({ length: 28 }, (_, i) => V3(Math.cos(i / 28 * Math.PI * 2) * 5.85, 0.78, 4 + Math.sin(i / 28 * Math.PI * 2) * 5.85)), { loop: true, posts: false, r: 0.08, name: 'Fountain Rim' });
  // mascot head: a giant tin robot, half sunk and rusting
  const head = new THREE.Group(); head.position.set(0, 0.7, 4); scene.add(head);
  // Clanky: the city's old tin mascot. Painted tin dome, rusted chin, a cracked
  // visor screen with the eyes still glowing, speaker ears, a stuck antenna.
  const tin = toon(0x3fa9b8), tinDark = toon(0x2a6f7d), chrome = toon(0xd9dde3, { rim: 0.6 }), screen = toon(0x141022);
  const glow = new THREE.MeshBasicMaterial({ color: 0xffe35a }), glowPink = new THREE.MeshBasicMaterial({ color: 0xff4fa3 });
  const skull = new THREE.Group(); skull.position.y = 1.55; skull.rotation.set(-0.12, 0.25, 0.14); head.add(skull);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), tin); dome.scale.set(1, 0.9, 1); skull.add(dome);
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 1.7, 1.4, 32), M.rust); jaw.position.y = -0.9; skull.add(jaw);
  const band = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.13, 8, 40), chrome); band.rotation.x = Math.PI / 2; band.position.y = -0.18; skull.add(band);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const r = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), chrome); r.position.set(Math.cos(a) * 2.36, -0.18, Math.sin(a) * 2.36); skull.add(r); }
  // visor screen with eyes
  const vis = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.25, 0.5), screen); vis.position.set(0, 0.75, 1.95); vis.rotation.x = -0.18; skull.add(vis);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.5, 0.4), chrome); frame.position.set(0, 0.75, 1.82); frame.rotation.x = -0.18; skull.add(frame);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 18), glow); e.rotation.x = Math.PI / 2 - 0.18; e.position.set(0.72 * sx, 0.8, 2.23); skull.add(e);
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.5, 20), tinDark); ear.rotation.z = Math.PI / 2; ear.position.set(2.35 * sx, 0.2, 0); skull.add(ear);
    const grill = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), chrome); grill.rotation.z = Math.PI / 2; grill.position.set(2.62 * sx, 0.2, 0); skull.add(grill);
  }
  const crack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.05), chrome); crack.position.set(0.25, 0.8, 2.22); crack.rotation.set(-0.18, 0, 0.5); skull.add(crack);
  // mouth grille on the rusted jaw
  for (let i = -3; i <= 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 0.2), chrome); t.position.set(i * 0.32, -0.75, 1.98); t.rotation.x = 0.35; skull.add(t); }
  // bent antenna with a flickering bulb
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), chrome); ant.position.set(0.7, 3.0, -0.3); ant.rotation.z = -0.45; skull.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), glowPink); bulb.position.set(1.22, 4.1, -0.3); skull.add(bulb);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tinDark); cap.position.y = 2.1; skull.add(cap);
  head.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  bakeGroup(head);
  B.cw.add({ type: 'cyl', x: 0, z: 4, y0: 0.7, y1: 4.4, r: 2.2 });
  // benches & lamps around plaza
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, x = Math.cos(a) * 11, z = 4 + Math.sin(a) * 11;
    const yaw = -a + Math.PI / 2;
    B.box(x, 0, z, 2.6, 0.45, 0.7, M.wood, { yaw, uv: 2 });
    const c = cw.colliders[cw.colliders.length - 1];
    const [ax, az] = c.dirToWorld(-1.25, 0.32), [bx, bz] = c.dirToWorld(1.25, 0.32);
    cw.addRail([V3(x + ax, 0.47, z + az), V3(x + bx, 0.47, z + bz)], { name: 'Bench' });
  }
  const lamp = (x, z, h = 5) => {
    B.add(new THREE.CylinderGeometry(0.09, 0.14, h, 8), M.dark, x, h / 2, z);
    B.add(new THREE.SphereGeometry(0.35, 12, 8), M.lamp, x, h + 0.1, z);
    B.add(new THREE.ConeGeometry(0.5, 0.4, 8), M.dark, x, h + 0.45, z);
  };
  for (const [x, z] of [[-14, -8], [14, -8], [-14, 18], [14, 18], [-26, 4], [26, 22]]) lamp(x, z);
  // terrace north with stairs, handrails, and planters
  B.aabb(-22, -4, 0, 1.6, -36, -26, M.concrete, { uv: 4 });
  B.aabb(4, 22, 0, 1.6, -36, -26, M.concrete, { uv: 4 });
  B.ramp(0, -23.5, 4, 2.5, 0, 1.6, Math.PI, M.concreteDark, { uv: 1 });
  for (let i = 0; i < 8; i++) B.add(new THREE.BoxGeometry(8, 0.05, 0.08), M.dark, 0, 0.2 * i + 0.05, -21.3 - i * 0.62);
  B.aabb(-4, 4, 0, 1.6, -36, -26, M.concrete); // landing between the halves
  B.rail([V3(-4.3, 0.95, -20.8), V3(-4.3, 2.55, -26.2), V3(-4.3, 2.55, -28)], { name: 'Handrail' });
  B.rail([V3(4.3, 0.95, -20.8), V3(4.3, 2.55, -26.2), V3(4.3, 2.55, -28)], { name: 'Handrail' });
  B.rail([V3(-21.5, 1.66, -26.02), V3(-4.6, 1.66, -26.02)], { posts: false, r: 0.06, name: 'Ledge' });
  B.rail([V3(4.6, 1.66, -26.02), V3(21.5, 1.66, -26.02)], { posts: false, r: 0.06, name: 'Ledge' });
  for (const x of [-16, -9, 9, 16]) {
    B.box(x, 1.6, -31, 3, 0.55, 2, M.brick, { uv: 2 });
    B.add(new THREE.BoxGeometry(2.7, 0.05, 1.7), M.grass, x, 2.17, -31);
    cw.addRail([V3(x - 1.5, 2.17, -30), V3(x + 1.5, 2.17, -30)], { name: 'Planter' });
  }
  // terrace kicker toward the B2 fire escape
  B.ramp(-12.5, -28, 1.2, 1.4, 1.6, 2.4, Math.PI, M.ply, { profile: 'quarter', coping: false });

  // ------------------------------------------------------------ north row buildings
  const building = (x0, x1, z0, z1, h, mat, roofMat = M.roof, trim = M.trimCream) => {
    B.aabb(x0, x1, 0, h, z0, z1, mat, { uv: 8 });
    B.aabb(x0 - 0.3, x1 + 0.3, h, h + 0.35, z0 - 0.3, z1 + 0.3, roofMat, { uv: 6 });
    // cornice trim strip (visual)
    B.add(new THREE.BoxGeometry(x1 - x0 + 0.8, 0.3, 0.2), trim, (x0 + x1) / 2, h - 0.3, z1 + 0.1); // flush with the facade
    return h + 0.35;
  };
  const b1 = building(-50, -26, -50, -36, 9, M.f1);
  const b2 = building(-22, -3, -50, -36, 6.5, M.f2, M.roof, M.trimTeal);
  const b3 = building(3, 22, -50, -36, 8, M.f3, M.roof, M.trimRed);
  const b4 = building(26, 50, -50, -36, 7, M.f4);
  // awnings over shopfronts (also bounceable roofs for jumping)
  const awning = (x, z, w, y, mat) => B.ramp(x, z + 0.9, w / 2, 0.9, y, y + 0.5, Math.PI, mat, { uv: 1 });
  awning(-38, -36, 8, 3.2, M.trimRed); awning(36, -36, 10, 3.0, M.trimTeal);
  sign('SPROCKET DELI', '#2a2530', '#ffd23f', -38, 4.8, -35.9, 8, 1.2, 0, true);
  sign('NITE OWL ARCADE', '#1a1030', '#ff4fa3', 36, 4.4, -35.9, 9, 1.3, 0, true);
  // fire escape up B2's front face: stepped landings
  const fe = [[-18.5, 3.0], [-14.5, 4.4], [-10.5, 5.8]];
  for (const [x, y] of fe) {
    B.aabb(x - 1.5, x + 1.5, y - 0.2, y, -36.4 + -0.01, -34.6, M.metal, { uv: 1 });
    B.rail([V3(x - 1.5, y + 0.9, -34.6), V3(x + 1.5, y + 0.9, -34.6)], { name: 'Fire Escape', postBase: y });
  }
  // rooftop props + pipe bridges across alleys
  B.cyl(-44, b1, -44, 2.2, 3, M.wood, { seg: 16 }); // water tower tank (legs below are decorative)
  B.add(new THREE.ConeGeometry(2.5, 1.4, 16), M.rust, -44, b1 + 3.7, -44);
  B.box(-38, b1, -46, 2, 1.2, 2, M.metal); B.box(-41, b1, -46, 1.5, 2.4, 1.5, M.metal, { uv: 1 }); // stepping AC units to tank top
  B.box(-15, b2, -46, 2.4, 1.1, 1.6, M.metal); B.box(-8, b2, -42, 1.6, 1.1, 1.6, M.metal);
  B.box(30, b4, -44, 2.4, 1.1, 1.6, M.metal); B.box(44, b4, -40, 3, 1.4, 3, M.glass, { tags: {} }); // skylight
  B.rail([V3(-27, b1 + 0.25, -43), V3(-21, b2 + 0.25, -43)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  B.rail([V3(-4, b2 + 0.25, -40), V3(4, b3 + 0.25, -40)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  B.rail([V3(21, b3 + 0.25, -46), V3(27, b4 + 0.25, -46)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  // roof-edge ledges are grindable along the front
  for (const [x0, x1, h] of [[-49.5, -26.5, b1], [-21.5, -3.5, b2], [3.5, 21.5, b3], [26.5, 49.5, b4]]) cw.addRail([V3(x0, h, -35.75), V3(x1, h, -35.75)], { name: 'Roof Ledge' });
  // billboard on B3 (wallride surface) with a hiding spot behind
  B.aabb(5, 20, b3, b3 + 5, -44.4, -44, M.dark);
  const bb = addDecal(TX.graffiti(2), 12.5, b3 + 2.5, -43.97, 15, 5);
  sign('MOXIE COLA — IT BOUNCES BACK', '#ff4fa3', '#fff', 12.5, b3 + 4.4, -43.96, 15, 0.9, 0);
  for (const x of [6, 12.5, 19]) B.add(new THREE.CylinderGeometry(0.12, 0.12, 2), M.dark, x, b3 + 1, -44.8);
  // alley dressing: dumpsters, wall graffiti, kicker
  for (const [x, z] of [[-24, -40], [24, -46], [-1.5, -47]]) B.box(x, 0, z, 1.6, 1.4, 2.6, M.trimTeal, { uv: 2 });
  addDecal(TX.graffiti(0), -25.98, 2.5, -42, 7, 3.5, Math.PI / 2);
  addDecal(TX.graffiti(5), 2.98, 2.5, -43, 7, 3.5, -Math.PI / 2);
  addDecal(TX.graffiti(7), 25.98, 2.6, -42, 7, 3.5, Math.PI / 2);
  addDecal(TX.graffiti(3), -2.98, 2.6, -44, 7, 3.5, Math.PI / 2);
  B.ramp(0, -52.5, 1.6, 1.2, 0, 0.9, Math.PI, M.ply, { profile: 'quarter', coping: false });

  // ------------------------------------------------------------ drainage canal
  const bank = (x0, x1, south) => {
    // street side is a rollable slope; the far side is a tall quarter for vert air
    const z = south ? -64.5 : -76, yaw = south ? 0 : Math.PI;
    B.ramp((x0 + x1) / 2, z, (x1 - x0) / 2, south ? 2.5 : 2, -4, 0, yaw, M.canal, { profile: south ? 'linear' : 'quarter', uv: 4, coping: false });
    cw.addRail([V3(x0 + 0.5, 0.05, south ? -62.05 : -77.95), V3(x1 - 0.5, 0.05, south ? -62.05 : -77.95)], { name: 'Canal Lip' });
  };
  bank(-90, -4, true); bank(4, 90, true); bank(-90, -4, false); bank(4, 90, false);
  ground(-90, 90, -74, -66, M.canal, -4, 8);
  // abutments under the bridge (wallride walls)
  B.aabb(-4, 4, -4, 0, -66, -62, M.brick, { uv: 3 }); B.aabb(-4, 4, -4, 0, -78, -74, M.brick, { uv: 3 });
  // bridge deck + railings
  B.aabb(-4, 4, -0.5, 0, -80, -60, M.concreteDark);
  B.rail([V3(-3.7, 0.95, -78), V3(-3.7, 0.95, -62)], { name: 'Bridge Rail', postBase: 0 });
  B.rail([V3(3.7, 0.95, -78), V3(3.7, 0.95, -62)], { name: 'Bridge Rail', postBase: 0 });
  // end walls & outflow pipes
  B.aabb(90, 94, -4, 1, -80, -60, M.concreteDark); B.aabb(-94, -90, -4, 1, -80, -60, M.concreteDark);
  const pipeRing = new THREE.Mesh(new THREE.TorusGeometry(3, 0.5, 10, 24), M.concreteDark); pipeRing.position.set(89.9, -1.5, -70); pipeRing.rotation.y = Math.PI / 2; scene.add(pipeRing);
  const pipeHole = new THREE.Mesh(new THREE.CircleGeometry(3, 24), M.dark); pipeHole.position.set(89.85, -1.5, -70); pipeHole.rotation.y = -Math.PI / 2; scene.add(pipeHole);
  // canal-floor features: a long drain-pipe rail and kickers
  B.rail([V3(-80, -3.4, -70), V3(-12, -3.4, -70)], { r: 0.12, mat: M.pipeRust, name: 'Drain Pipe', postStep: 6 });
  B.rail([V3(12, -3.4, -70), V3(60, -3.1, -70), V3(80, -2.2, -70)], { r: 0.12, mat: M.pipeRust, name: 'Drain Pipe', postStep: 6 });
  B.ramp(-40, -70, 1.5, 1.4, -4, -3.0, Math.PI / 2, M.ply, { profile: 'quarter', coping: false });
  B.ramp(40, -70, 1.5, 1.4, -4, -3.0, -Math.PI / 2, M.ply, { profile: 'quarter', coping: false });
  B.box(-62, -4, -68, 4, 0.7, 2, M.concrete, { uv: 2 });
  cw.addRail([V3(-64, -3.3, -67), V3(-60, -3.3, -67)], { name: 'Ledge' });
  // canal water trickle
  const water = new THREE.Mesh(new THREE.PlaneGeometry(180, 2.2), new THREE.MeshLambertMaterial({ color: 0x3d7c8c, transparent: true, opacity: 0.6, emissive: 0x0a2a30 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -3.97, -68.3); scene.add(water);
  // canal-side street fence (grindable)
  B.rail([V3(-88, 0.9, -61.4), V3(-10, 0.9, -61.4)], { name: 'Fence Rail', postStep: 3 });
  B.rail([V3(10, 0.9, -61.4), V3(88, 0.9, -61.4)], { name: 'Fence Rail', postStep: 3 });
  // north of the canal: warehouses form the skyline wall
  for (let i = 0; i < 6; i++) {
    const x0 = -110 + i * 38 + (i === 0 ? 8 : 0), wd = i === 5 || i === 0 ? 26 : 34; const h = 10 + (i % 3) * 4; // the last one stops short: the lane to the Coyote Dam tunnel
    B.aabb(x0, x0 + wd, 0, h, -112, -90, [M.f1, M.f2, M.f4][i % 3], { uv: 8 });
    B.aabb(x0 - 0.3, x0 + wd + 0.3, h, h + 0.4, -112.3, -89.7, M.roof);
  }
  addDecal(TX.graffiti(1), -40, 4, -89.95, 14, 6.5, 0);
  addDecal(TX.graffiti(4), 30, 4, -89.95, 14, 6.5, 0);
  // north bank skate features
  B.ramp(-60, -86, 6, 1.6, 0, 1.4, Math.PI, M.ply, { profile: 'quarter' });
  B.ramp(60, -86, 6, 1.6, 0, 1.4, Math.PI, M.ply, { profile: 'quarter' });
  B.box(0, 0, -86, 8, 0.6, 3, M.concrete, { uv: 2 });
  cw.addRail([V3(-4, 0.62, -84.5), V3(4, 0.62, -84.5)], { name: 'Ledge' });

  // ------------------------------------------------------------ mini skatepark (plaza east)
  B.ramp(42.5, 0, 8, 1.6, 0, 2.8, Math.PI / 2, M.ply, { profile: 'quarter' });
  B.aabb(44.1, 46.5, 0, 2.8, -8, 8, M.ply, { uv: 2 });
  B.ramp(24.5, 0, 8, 1.6, 0, 2.8, -Math.PI / 2, M.ply, { profile: 'quarter' });
  B.aabb(20.5, 22.9, 0, 2.8, -8, 8, M.ply, { uv: 2 });
  B.ramp(18.5, -6, 1, 2, 0, 2.8, Math.PI / 2, M.concreteDark, { uv: 1 }); // stair-ramp up to the deck from the plaza
  addDecal(TX.graffiti(6), 20.49, 1.4, 3, 6, 2.6, -Math.PI / 2);
  // funbox with ledges and a rail
  B.aabb(31, 36, 0, 0.8, -3, 3, M.ply, { uv: 2 });
  B.ramp(29.5, 0, 3, 1.5, 0, 0.8, Math.PI / 2, M.ply);
  B.ramp(37.5, 0, 3, 1.5, 0, 0.8, -Math.PI / 2, M.ply);
  cw.addRail([V3(31.1, 0.82, -3), V3(35.9, 0.82, -3)], { name: 'Funbox Ledge' });
  cw.addRail([V3(31.1, 0.82, 3), V3(35.9, 0.82, 3)], { name: 'Funbox Ledge' });
  B.rail([V3(33.5, 1.25, -2.5), V3(33.5, 1.25, 2.5)], { name: 'Funbox Rail', postBase: 0.8 });
  B.rail([V3(27, 0.6, 12), V3(40, 0.6, 12)], { name: 'Flat Bar' });
  B.rail([V3(27, 0.6, -12), V3(40, 1.6, -12)], { name: 'Kinked Bar' });
  B.ramp(33.5, -16.5, 2, 1.5, 0, 1.0, 0, M.ply, { profile: 'quarter', coping: false });
  B.ramp(33.5, 16.5, 2, 1.5, 0, 1.0, Math.PI, M.ply, { profile: 'quarter', coping: false });

  // ------------------------------------------------------------ Moe's junk shack (plaza west)
  B.aabb(-37, -30, 0, 3.6, -19, -11, M.rust, { uv: 3 });
  B.ramp(-29.2, -15, 4.2, 0.8, 3.4, 3.9, -Math.PI / 2, M.trimTeal, { uv: 1 });
  sign("MOE'S DOORBELL EMPORIUM", '#2f8a8a', '#ffe14a', -29.95, 4.6, -15, 6.5, 0.9, Math.PI / 2, true);
  for (let i = 0; i < 9; i++) B.add(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 10).rotateZ(Math.PI / 2), [M.yellow, M.trimRed, M.white][i % 3], -29.95, 1.2 + (i % 3) * 0.5, -18 + Math.floor(i / 3) * 1.1);
  B.box(-29.5, 0, -10, 1.2, 2.1, 1, M.white, { uv: 2 }); // Moe's fridge (he lives in it)
  B.box(-33, 0, -9.5, 2.4, 0.8, 1.2, M.wood); // crates by the shack

  // ------------------------------------------------------------ Gutterglow Galleria (mall)
  const mx0 = -100, mx1 = -58, mz0 = -28, mz1 = 28, mh = 12;
  B.aabb(mx1 - 2, mx1, 0, mh, mz0, -5, M.brick, { uv: 4 }); B.aabb(mx1 - 2, mx1, 0, mh, 5, mz1, M.brick, { uv: 4 });
  B.aabb(mx1 - 2, mx1, 6, mh, -5, 5, M.brick, { uv: 4 });
  B.aabb(mx0, mx0 + 2, 0, mh, mz0, mz1, M.brick, { uv: 4 });
  B.aabb(mx0, mx1, 0, mh, mz0, mz0 + 2, M.brick, { uv: 4 }); B.aabb(mx0, mx1, 0, mh, mz1 - 2, mz1, M.brick, { uv: 4 });
  // roof with a skylight hole
  B.aabb(mx0, mx1, mh, mh + 0.6, mz0, -6, M.roof); B.aabb(mx0, mx1, mh, mh + 0.6, 6, mz1, M.roof);
  B.aabb(mx0, -86, mh, mh + 0.6, -6, 6, M.roof); B.aabb(-74, mx1, mh, mh + 0.6, -6, 6, M.roof);
  sign('GUTTERGLOW GALLERIA', '#1a1030', '#3ff2d6', mx1 + 0.05, 9, 0, 14, 2, Math.PI / 2, true);
  // interior: ring mezzanine at y=5, escalators, railings
  const fy = 5;
  B.aabb(-98, -60, fy - 0.5, fy, -26, -19, M.tile, { uv: 4 });
  B.aabb(-98, -60, fy - 0.5, fy, 19, 26, M.tile, { uv: 4 });
  B.aabb(-98, -91, fy - 0.5, fy, -19, 19, M.tile, { uv: 4 });
  // railings stand on the mezzanine lip (slab edges at z=±19 and x=-91)
  B.rail([V3(-91.2, fy + 0.9, -19.2), V3(-62, fy + 0.9, -19.2)], { name: 'Mall Railing', postBase: fy });
  B.rail([V3(-91.2, fy + 0.9, 19.2), V3(-62, fy + 0.9, 19.2)], { name: 'Mall Railing', postBase: fy });
  B.rail([V3(-91.2, fy + 0.9, -14), V3(-91.2, fy + 0.9, 14)], { name: 'Mall Railing', postBase: fy });
  B.ramp(-70, -15, 1.6, 4, 0, fy, Math.PI, M.metal, { uv: 1 });
  B.ramp(-84, 15, 1.6, 4, 0, fy, 0, M.metal, { uv: 1 });
  for (const sx of [-1, 1]) {
    B.rail([V3(-70 + sx * 1.75, 1.0, -11), V3(-70 + sx * 1.75, fy + 1.0, -19)], { name: 'Escalator Rail', posts: false, r: 0.07, mat: M.dark });
    B.rail([V3(-84 + sx * 1.75, 1.0, 11), V3(-84 + sx * 1.75, fy + 1.0, 19)], { name: 'Escalator Rail', posts: false, r: 0.07, mat: M.dark });
  }
  ground(-98, -58, -26, -3, M.tile, 0.012, 4); ground(-98, -58, 3, 26, M.tile, 0.012, 4);
  ground(-98, -83, -3, 3, M.tile, 0.012, 4); ground(-77, -58, -3, 3, M.tile, 0.012, 4);
  // atrium floor around the weak slab (the slab itself is an entity); basement below
  cw.pits.push({ x0: -88, x1: -72, z0: -8, z1: 8, y: -6 });
  B.aabb(-88, -72, -0.5, 0.0, -8, -3, M.tile, { uv: 4 }); B.aabb(-88, -72, -0.5, 0.0, 3, 8, M.tile, { uv: 4 });
  B.aabb(-88, -83, -0.5, 0.0, -3, 3, M.tile, { uv: 4 }); B.aabb(-77, -72, -0.5, 0.0, -3, 3, M.tile, { uv: 4 });
  // basement walls + floor
  B.aabb(-89, -88, -6, 0, -9, 9, M.concreteDark); B.aabb(-72, -71, -6, 0, -9, 9, M.concreteDark);
  B.aabb(-88, -72, -6, 0, -9, -8, M.concreteDark); B.aabb(-88, -72, -6, 0, 8, 9, M.concreteDark);
  ground(-88, -72, -8, 8, M.concreteDark, -5.99, 4);
  // fountain planter, shop fronts, neon
  B.box(-66, 0, -6, 4, 0.6, 2.5, M.trimTeal, { uv: 2 }); cw.addRail([V3(-68, 0.62, -4.75), V3(-64, 0.62, -4.75)], { name: 'Planter' });
  B.box(-66, 0, 6, 4, 0.6, 2.5, M.trimTeal, { uv: 2 }); cw.addRail([V3(-68, 0.62, 4.75), V3(-64, 0.62, 4.75)], { name: 'Planter' });
  sign('PRETZEL PLANET', '#ff8a2f', '#1a1030', -79, 3.2, -25.9, 7, 1, 0, true);
  sign('VHS VAULT', '#3ff2d6', '#1a1030', -93, 3.2, 25.9, 6, 1, Math.PI, true);
  sign('ARCADIA', '#ff4fa3', '#fff', -97.9, 8, 0, 6, 1.2, Math.PI / 2, true);
  addDecal(TX.graffiti(8), -97.95, 2.5, -10, 8, 4, Math.PI / 2);
  // shutter + plate parking lot are entities; lot dressing:
  for (let i = 0; i < 4; i++) B.add(new THREE.PlaneGeometry(0.2, 5).rotateX(-Math.PI / 2), M.white, -54 + i * 4, 0.02, 24);
  B.box(-36, 0, 26, 3.6, 1.4, 1.8, M.car, { uv: 4 }); B.box(-44, 0, -24, 3.6, 1.4, 1.8, M.car, { uv: 4 });

  // ------------------------------------------------------------ construction site & tower
  for (const [x0, x1, z0, z1] of [[48, 96, -31, -30], [48, 96, 30, 31], [96, 97, -31, 31], [48, 49, -31, -10], [48, 49, 10, 31]]) {
    B.aabb(x0, x1, 0, 2.2, z0, z1, M.hazard, { uv: 2 });
  }
  // L1 ledge (rubber-only height)
  B.aabb(64, 70, 0, 5.0, -4, 4, M.concrete, { uv: 3 });
  addDecal(TX.graffiti(9), 63.97, 2.2, 0, 6, 3, -Math.PI / 2);
  sign('DANGER: BOUNCY TERRAIN', '#f2c230', '#1d1b1a', 63.95, 4.3, 0, 4.4, 0.5, -Math.PI / 2);
  B.aabb(80, 86, 0, 6.0, -3, 3, M.concrete, { uv: 3 }); // L2
  B.aabb(81, 85, 0, 7.4, -8, -5, M.rust, { uv: 2 }); // G1
  B.aabb(81, 85, 0, 8.8, -12, -9, M.rust, { uv: 2 }); // G2
  B.aabb(78, 88, 12.9, 13.5, -24, -18, M.metal, { uv: 2 }); // L3 (on stilts)
  for (const [x, z] of [[78.4, -23.6], [87.6, -23.6], [78.4, -18.4], [87.6, -18.4]]) B.box(x, 0, z, 0.6, 12.9, 0.6, M.rust, { uv: 2 });
  B.aabb(68, 78, 13.1, 13.5, -21.7, -20.3, M.rust, { uv: 1 }); // beam B1 (1.4 m: a balance moment, not a coin flip on touch)
  for (const [x, z, h] of [[66, -21, 14.8], [63, -18, 16.1], [63, -14, 17.4]]) { B.box(x, 0, z, 1.6, h, 1.6, M.rust, { uv: 2 }); }
  B.aabb(57, 68, 17.9, 18.5, -12, -2, M.metal, { uv: 2 }); // top deck
  for (const [x, z] of [[57.5, -11.5], [67.5, -11.5], [57.5, -2.5], [67.5, -2.5]]) B.box(x, 0, z, 0.6, 17.9, 0.6, M.rust, { uv: 2 });
  B.rail([V3(57.2, 18.8, -7), V3(31, 1.0, -7)], { name: 'Girder Slide', r: 0.12, mat: M.yellow, posts: false });
  // scaffolding look: diagonal braces
  for (let i = 0; i < 6; i++) B.add(new THREE.CylinderGeometry(0.06, 0.06, 6), M.pipe, 82 + (i % 2) * 4, 3 + Math.floor(i / 2) * 3.5, 6.5, 0, 0, 0.7 * (i % 2 ? 1 : -1));
  // crane mast + boom (decorative silhouette)
  B.box(90, 0, 22, 1.4, 30, 1.4, M.yellow, { uv: 2 });
  B.add(new THREE.BoxGeometry(1, 1, 34), M.yellow, 90, 30, 8);
  B.add(new THREE.BoxGeometry(3, 2, 3), M.dark, 90, 29, 26);
  // stacked I-beams & a cement mixer
  for (let i = 0; i < 3; i++) B.box(56, i * 0.5, 18, 8, 0.5, 0.6 + i * 0.1, M.rust, { uv: 2 });
  cw.addRail([V3(52, 1.5, 18), V3(60, 1.5, 18)], { name: 'I-Beam' });
  B.cyl(70, 0, 20, 1.6, 2.6, M.trimTeal, { seg: 14 });

  // ------------------------------------------------------------ Clank junkyard (south)
  const jx0 = -20, jx1 = 40, jz0 = 42, jz1 = 96;
  B.aabb(jx0, 5, 0, 3.5, jz0, jz0 + 1, M.rust, { uv: 3 }); B.aabb(15, jx1, 0, 3.5, jz0, jz0 + 1, M.rust, { uv: 3 });
  B.aabb(jx0, jx1, 0, 3.5, jz1 - 1, jz1, M.rust, { uv: 3 });
  B.aabb(jx0, jx0 + 1, 0, 3.5, jz0, jz1, M.rust, { uv: 3 }); B.aabb(jx1 - 1, jx1, 0, 3.5, jz0, jz1, M.rust, { uv: 3 });
  sign('CLANK TERRITORY — KEEP OUT', '#b8433a', '#fff', 10, 4.6, 41.9, 10, 1.1, Math.PI, false);
  B.add(new THREE.BoxGeometry(0.4, 5, 0.4), M.dark, 4.8, 2.5, 42); B.add(new THREE.BoxGeometry(0.4, 5, 0.4), M.dark, 15.2, 2.5, 42);
  // car stacks
  for (const [x, z, n, yaw] of [[-12, 52, 2, 0.1], [-12, 62, 3, -0.05], [32, 54, 2, 0.2], [30, 84, 3, 0], [-10, 86, 1, 0.4]]) {
    for (let i = 0; i < n; i++) B.box(x + (i % 2) * 0.3, i * 1.5, z, 4, 1.5, 2, M.car, { uv: 4, yaw: yaw + i * 0.08 });
  }
  // car-hood kickers and a scrap mound quarter
  B.ramp(4, 60, 1.4, 1.3, 0, 1.0, 0, M.metal);
  B.ramp(22, 70, 1.4, 1.3, 0, 1.2, Math.PI / 2, M.metal);
  B.ramp(10, 92.5, 9, 2.5, 0, 3.2, 0, M.dirt, { profile: 'quarter', uv: 3 });
  // tire stacks
  for (const [x, z] of [[0, 78], [2, 80], [18, 50], [-4, 70]]) for (let i = 0; i < 3; i++) B.cyl(x, i * 0.4, z, 0.6, 0.4, M.dark, { seg: 12, collide: i === 2 ? true : false, cr: 0.65 });
  // the crusher (tape on top)
  B.aabb(24, 30, 0, 4.5, 74, 80, M.hazard, { uv: 3 }); B.aabb(23, 31, 4.5, 5.5, 73, 81, M.metal, { uv: 2 });
  B.rail([V3(-2, 0.8, 66), V3(12, 0.8, 66)], { name: 'Bumper Rail' });



  // ------------------------------------------------------------ The Rustway (abandoned elevated freight line)
  // One long line linking the skatepark to the Deep End: a ramp up by the park, a deck east along the
  // construction fence, a corner south past the junkyard with a collapsed span to gap, then a long
  // downhill that runs straight through the pool's gate. You can ride underneath it too.
  {
    const H = 3.5, T = 0.5; // deck top and slab thickness
    const slab = (x0, x1, z0, z1) => {
      B.aabb(x0, x1, H - T, H, z0, z1, M.concreteDark, { uv: 3 });
      // rusty girders under the long edges (visual only)
      if (x1 - x0 > z1 - z0) { B.aabb(x0, x1, H - T - 0.35, H - T, z0, z0 + 0.3, M.rust, { uv: 2, collide: false }); B.aabb(x0, x1, H - T - 0.35, H - T, z1 - 0.3, z1, M.rust, { uv: 2, collide: false }); }
      else { B.aabb(x0, x0 + 0.3, H - T - 0.35, H - T, z0, z1, M.rust, { uv: 2, collide: false }); B.aabb(x1 - 0.3, x1, H - T - 0.35, H - T, z0, z1, M.rust, { uv: 2, collide: false }); }
    };
    const pillars = (pts) => { for (const [x, z] of pts) B.cyl(x, 0, z, 0.38, H - T, M.rust, { seg: 10 }); };
    // west ramp up (rises toward +x), beside the skatepark's south end
    B.ramp(25, 36, 2.2, 5, 0, H, Math.PI / 2, M.concreteDark, { uv: 3 });
    // east leg along the construction fence
    slab(30, 60, 33.8, 38.2);
    pillars([[34, 34.6], [34, 37.4], [42, 34.6], [42, 37.4], [50, 34.6], [50, 37.4], [57.5, 34.6], [57.5, 37.4]]);
    // south leg past the junkyard, with a collapsed span (z 55..58.5) to gap
    slab(55.8, 60.2, 38.2, 55); slab(55.8, 60.2, 58.5, 78);
    pillars([[56.4, 46], [59.6, 46], [56.4, 53.8], [59.6, 53.8], [56.4, 59.7], [59.6, 59.7], [56.4, 68], [59.6, 68], [56.4, 76], [59.6, 76]]);
    // broken ends: a lip of rebar and a hazard board on each side of the hole
    for (const z of [55, 58.5]) B.aabb(55.8, 60.2, H, H + 0.08, z - 0.15, z + 0.15, M.hazard, { uv: 1, collide: false });
    // the east turn and the hill: 3.5 m down over 14 m, straight at the Deep End's gate
    slab(54.5, 62, 78, 86.5); // a wide corner pad: room to carve (or powerslide) the turn
    pillars([[55.2, 85.8], [61.3, 85.8], [61.3, 78.7]]);
    B.ramp(69, 82.5, 4, 7, 0, H, -Math.PI / 2, M.concreteDark, { uv: 3 }); // as wide as the corner pad
    // a launch kicker in the south half of the pool gate: hit it off the hill to fly into the bowl
    B.ramp(77.2, 83.1, 1.0, 0.9, 0, 0.7, Math.PI / 2, M.ply, { uv: 1 });
    // freight tracks down the middle (low grind rails) and side rails
    const track = (a, b) => B.rail([a, b], { posts: false, r: 0.06, name: 'Freight Track', mat: M.pipeRust });
    track(V3(30.5, H + 0.08, 35.3), V3(59.5, H + 0.08, 35.3)); track(V3(30.5, H + 0.08, 36.7), V3(56, H + 0.08, 36.7));
    track(V3(57.3, H + 0.08, 38.5), V3(57.3, H + 0.08, 54.6)); track(V3(58.7, H + 0.08, 38.5), V3(58.7, H + 0.08, 54.6));
    track(V3(57.3, H + 0.08, 58.9), V3(57.3, H + 0.08, 84)); track(V3(58.7, H + 0.08, 58.9), V3(58.7, H + 0.08, 80.5));
    B.rail([V3(31, H + 0.85, 33.95), V3(59.8, H + 0.85, 33.95)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    B.rail([V3(60.05, H + 0.85, 39), V3(60.05, H + 0.85, 54.6)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    B.rail([V3(60.05, H + 0.85, 58.9), V3(60.05, H + 0.85, 77.8)], { name: 'Rustway Rail', postBase: H, postStep: 3 });
    // a handrail down the hill (its south edge)
    B.rail([V3(62, H + 0.85, 86.35), V3(75.6, 0.85, 86.35)], { name: 'Hill Rail', postBase: 0, postStep: 2.5 });
    // dressing: a signal gantry over the deck, a sign at the bottom of the ramp up
    B.box(46, H, 33.9, 0.3, 3.2, 0.3, M.dark); B.box(46, H, 38.1, 0.3, 3.2, 0.3, M.dark);
    B.box(46, H + 3.2, 36, 0.4, 0.4, 4.6, M.dark, { collide: false });
    for (const [z, c] of [[35, M.neonPink], [37, M.neonYel]]) B.add(new THREE.SphereGeometry(0.2, 10, 8), c, 46.25, H + 3.08, z); // hung from the crossbar
    sign('THE RUSTWAY', '#5a3a2a', '#ffd23f', 22.7, 2.2, 31.5, 5, 1, Math.PI, false);
    B.add(new THREE.BoxGeometry(0.25, 3, 0.25), M.dark, 20.4, 1.5, 31.6); B.add(new THREE.BoxGeometry(0.25, 3, 0.25), M.dark, 25, 1.5, 31.6);
    addDecal(TX.graffiti(3), 59.95 + 0.27, 1.5, 70, 6, 2.4, Math.PI / 2);
  }

  // ------------------------------------------------------------ The Deep End (drained pool, east lot)
  // A pool sunk into the ground: coping at street level, a 3.2 m deep bowl with quarter walls all
  // round (their copings grind), a low spine across the middle and a diving board over the deep end.
  {
    const x0 = 82, x1 = 102, z0 = 70, z1 = 94, fy = -3.2, w = 1.6; // w = depth/2: a true quarter circle, vertical at the coping
    cw.pits.push({ x0, x1, z0, z1, y: fy });
    ground(x0, x1, z0, z1, M.poolDeep, fy, 4);
    // all four walls run the full length; where they overlap the higher surface wins: square-pool corners
    B.ramp((x0 + x1) / 2, z0 + w, (x1 - x0) / 2, w, fy, 0, Math.PI, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp((x0 + x1) / 2, z1 - w, (x1 - x0) / 2, w, fy, 0, 0, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(x0 + w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, -Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    B.ramp(x1 - w, (z0 + z1) / 2, (z1 - z0) / 2, w, fy, 0, Math.PI / 2, M.pool, { profile: 'quarter', uv: 3 });
    // a tile band just under the coping, like a real pool
    for (const [x, z, ww, yaw] of [[(x0 + x1) / 2, z0 + 0.02, x1 - x0, 0], [(x0 + x1) / 2, z1 - 0.02, x1 - x0, Math.PI], [x0 + 0.02, (z0 + z1) / 2, z1 - z0, Math.PI / 2], [x1 - 0.02, (z0 + z1) / 2, z1 - z0, -Math.PI / 2]]) {
      B.add(new THREE.PlaneGeometry(ww, 0.35), M.trimTeal, x, -0.2, z, yaw);
    }
    // spine across the middle (back-to-back quarters), with its own grindable top
    const sz = (z0 + z1) / 2, sh = fy + 1.3;
    B.ramp((x0 + x1) / 2, sz - 1.1, 6, 1.1, fy, sh, 0, M.pool, { profile: 'quarter', uv: 2, coping: false });
    B.ramp((x0 + x1) / 2, sz + 1.1, 6, 1.1, fy, sh, Math.PI, M.pool, { profile: 'quarter', uv: 2, coping: false });
    B.rail([V3((x0 + x1) / 2 - 5.8, sh + 0.04, sz), V3((x0 + x1) / 2 + 5.8, sh + 0.04, sz)], { posts: false, r: 0.07, name: 'Spine' });
    // deep-end drain and a puddle
    B.add(new THREE.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2), M.dark, 92, fy + 0.02, 90);
    const pud = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), new THREE.MeshLambertMaterial({ color: 0x3d7c8c, transparent: true, opacity: 0.55, emissive: 0x0a2a30 }));
    pud.rotation.x = -Math.PI / 2; pud.position.set(90.5, fy + 0.03, 88.5); scene.add(pud);
    // diving board at the deep (north) end: a springy plank to ride off, over the bowl
    B.box(92, 0.45, 93.6, 1.0, 0.12, 5.4, M.white, { uv: 1 });
    B.ramp(92, 97.65, 0.7, 1.35, 0, 0.57, Math.PI, M.concrete, { uv: 1 }); // one smooth run-up onto the plank
    // pool deck paving (four strips round the hole), loungers, a lifeguard chair, a fence and the sign
    ground(76, 108, 64, z0, M.concrete, 0.01, 4); ground(76, 108, z1, 102, M.concrete, 0.01, 4);
    ground(76, x0, z0, z1, M.concrete, 0.01, 4); ground(x1, 108, z0, z1, M.concrete, 0.01, 4);
    for (const z of [74, 79, 84]) { B.box(105, 0, z, 1.0, 0.4, 2.2, M.white, { uv: 1 }); B.box(105, 0.4, z - 0.9, 1.0, 0.5, 0.25, M.trimTeal, { uv: 1, collide: false }); }
    B.aabb(77.4, 78.2, 0, 2.4, 80.5, 81.3, M.white, { uv: 1 }); B.aabb(76.8, 78.8, 2.4, 2.6, 79.9, 81.9, M.trimRed, { uv: 1 });
    for (const [a, b, c, d] of [[75, 109, 63, 63.4], [75, 109, 102.6, 103], [108.6, 109, 63, 103]]) B.aabb(a, b, 0, 1.3, c, d, M.metal, { uv: 2 });
    B.aabb(75, 75.4, 0, 1.3, 63, 76, M.metal, { uv: 2 }); B.aabb(75, 75.4, 0, 1.3, 88, 103, M.metal, { uv: 2 }); // gate gap on the city side
    B.rail([V3(75.2, 1.35, 63.2), V3(75.2, 1.35, 76)], { posts: false, name: 'Pool Fence' });
    B.rail([V3(75.2, 1.35, 88), V3(75.2, 1.35, 102.8)], { posts: false, name: 'Pool Fence' });
    sign('THE DEEP END', '#2f8a8a', '#fff3dc', 75.0, 3.2, 82, 8, 1.4, -Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.3, 3.2, 0.3), M.dark, 75.1, 1.6, 78.3); B.add(new THREE.BoxGeometry(0.3, 3.2, 0.3), M.dark, 75.1, 1.6, 85.7);
  }

  // ------------------------------------------------------------ The Substation (secret DIY spot, east edge)
  // A walled-off old power substation that locals turned into a DIY spot. The only way in is the
  // cracked section of its west wall (z -40..-34, an entities.js breakable): wall-plant it, or hit it
  // heavy. Inside: a mini ramp with decks, transformer ledges, a kinked bus-bar rail and a bank-to-wall.
  {
    const x0 = 103, x1 = 126, z0 = -52, z1 = -14, WH = 4.5;
    ground(x0, x1, z0, z1, M.concrete, 0.01, 4);
    // perimeter walls (the cracked gap in the west wall is filled by the breakable)
    B.aabb(x0, x0 + 0.6, 0, WH, z0, -40, M.brick, { uv: 3 }); B.aabb(x0, x0 + 0.6, 0, WH, -34, z1, M.brick, { uv: 3 });
    B.aabb(x0, x1, 0, WH, z0, z0 + 0.6, M.brick, { uv: 3 }); B.aabb(x0, x1, 0, WH, z1 - 0.6, z1, M.brick, { uv: 3 });
    B.aabb(125.4, x1, 0, WH, z0, z1, M.brick, { uv: 3 });
    for (const z of [-51.6, -14.4]) B.aabb(x0, x1, WH, WH + 0.25, z - 0.25, z + 0.25, M.metal, { uv: 2, collide: false }); // razor-wire capping (visual)
    // mini ramp across the north end: two true quarters (1.8 m) facing over a 9 m flat, with decks
    const mh = 1.8, mz = -47;
    B.ramp(107.9, mz, 3.5, 0.9, 0, mh, -Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.ramp(118.9, mz, 3.5, 0.9, 0, mh, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.aabb(103.6, 107, 0, mh, -51.4, -43.5, M.ply, { uv: 2 }); B.aabb(119.8, 125.4, 0, mh, -51.4, -43.5, M.ply, { uv: 2 });
    B.ramp(122.6, -40.75, 2.8, 2.75, 0, mh, Math.PI, M.ply, { uv: 2 }); // roll-in ramp up onto the east deck
    // transformer ledges and the bus bar between them
    B.aabb(107, 110.5, 0, 1.0, -30, -27, M.trimTeal, { uv: 1 }); B.aabb(115, 118.5, 0, 1.0, -22, -19, M.trimTeal, { uv: 1 });
    B.rail([V3(107.1, 1.04, -27.02), V3(110.4, 1.04, -27.02)], { posts: false, r: 0.05, name: 'Transformer Ledge' });
    B.rail([V3(115.1, 1.04, -19.02), V3(118.4, 1.04, -19.02)], { posts: false, r: 0.05, name: 'Transformer Ledge' });
    for (const [x, z] of [[108.75, -30], [116.75, -22]]) { // cooling fins on the north face (low, visual); tops stay clean ledges
      for (let i = -3; i <= 3; i++) B.add(new THREE.BoxGeometry(0.08, 0.75, 0.3), M.dark, x + i * 0.45, 0.45, z - 0.15);
    }
    B.rail([V3(112.8, 0.55, -33), V3(112.8, 1.25, -25), V3(112.8, 1.25, -17)], { name: 'Bus Bar', postStep: 2, mat: M.pipeRust });
    // bank-to-wall along the east wall: carve up it, then wallride the wall above
    B.ramp(123.8, -24, 8, 1.6, 0, 2.0, Math.PI / 2, M.concreteDark, { uv: 3 });
    // dressing: a hanging work lamp, warning signs, DIY paint, cable spool
    sign('DANGER  ·  KEEP OUT', '#f2c230', '#1d1b22', x0 - 0.02, 3.2, -45, 5, 0.9, -Math.PI / 2, false);
    sign('THE SUBSTATION', '#1d1b22', '#3ff2d6', 125.38, 3.4, -32, 7, 1.2, -Math.PI / 2, true);
    addDecal(TX.graffiti(5), x0 + 0.62, 1.6, -24, 7, 2.6, Math.PI / 2);
    addDecal(TX.graffiti(1), 114, 1.6, z1 - 0.62, 6, 2.4, Math.PI);
    B.cyl(110, 0, -37, 0.9, 0.9, M.wood, { seg: 14 });
    B.add(new THREE.SphereGeometry(0.25, 10, 8), M.lamp, 113.5, 3.6, -38); B.add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), M.dark, 113.5, 4.2, -38); B.aabb(103.6, 125.4, 4.62, 4.72, -38.05, -37.95, M.dark, { uv: 1, collide: false }); // work lamp on a cable across the yard
    // street side: a kicker lined up square with the cracked section, for a wall plant
    B.ramp(99.4, -37, 2.2, 1.0, 0, 0.75, Math.PI / 2, M.ply, { uv: 1 });
  }

  // ------------------------------------------------------------ Gutter Garage (three-level car park, north-east lot)
  // Ground floor open on all sides; a ramp at the east end climbs to level 2, a ramp at the west end
  // climbs to the roof. The roof has a quarter pipe, a curb, ledges, and a kicker at the west parapet
  // that gaps onto the Rustway deck (Garage to Rustway). Level 2's west edge is open: drop off it.
  {
    const x0 = 66, x1 = 122, z0 = 36, z1 = 58, L2 = 3.5, L3 = 7, T = 0.4;
    const slab = (a, b, y, c, d) => { B.aabb(a, b, y - T, y, c, d, M.concreteDark, { uv: 3 }); B.aabb(a, b, y - T - 0.05, y - T, c, d, M.dark, { uv: 2, collide: false }); };
    slab(x0, x1, L2, z0, 52.5); slab(x0, 100, L2, 52.5, z1); // level 2, open above ramp A
    slab(x0, x1, L3, 41.5, z1); slab(88, x1, L3, z0, 41.5); // roof, open above ramp B
    B.ramp(108, 55.25, 2.75, 8, 0, L2, -Math.PI / 2, M.concreteDark, { uv: 3 }); // ramp A: street → level 2 (enter at the east end)
    B.ramp(80, 38.75, 2.75, 8, L2, L3, Math.PI / 2, M.concreteDark, { uv: 3, base: L2 }); // ramp B: level 2 → roof
    // columns (kept clear of the ramps)
    for (const x of [70, 80, 90, 100, 110, 118]) for (const z of [40, 47, 54]) {
      if (!(x >= 100 && x <= 116 && z > 52)) B.cyl(x, 0, z, 0.35, L2 - T, M.concrete, { seg: 10 });
      if (!(x >= 72 && x <= 88 && z < 42) && !(x >= 100 && z > 52)) B.cyl(x, L2, z, 0.35, L3 - L2 - T, M.concrete, { seg: 10 });
    }
    // level 2 guard rails (grindable) on the north and south edges
    B.rail([V3(88.5, L2 + 0.9, 36.25), V3(121.7, L2 + 0.9, 36.25)], { name: 'Garage Rail', postBase: L2, postStep: 3 });
    B.rail([V3(66.3, L2 + 0.9, 57.75), V3(99.7, L2 + 0.9, 57.75)], { name: 'Garage Rail', postBase: L2, postStep: 3 });
    // roof parapets with a grindable ledge on top; a gap in the west parapet for the kicker
    const par = (a, b, c, d) => B.aabb(a, b, L3, L3 + 0.8, c, d, M.concrete, { uv: 2 });
    par(88, x1, z0, z0 + 0.3); par(x0, x1, z1 - 0.3, z1); par(x1 - 0.3, x1, z0, z1); par(x0, x0 + 0.3, 41.5, 44); par(x0, x0 + 0.3, 50, z1);
    B.rail([V3(88.2, L3 + 0.84, 36.15), V3(121.85, L3 + 0.84, 36.15)], { posts: false, r: 0.06, name: 'Garage Ledge' });
    B.rail([V3(66.15, L3 + 0.84, 57.85), V3(121.85, L3 + 0.84, 57.85)], { posts: false, r: 0.06, name: 'Garage Ledge' });
    // roof: a kicker aimed west at the Rustway, a curb, a quarter pipe against the east parapet
    B.ramp(68.2, 47, 3, 1.2, L3, L3 + 0.4, -Math.PI / 2, M.ply, { uv: 1, base: L3 });
    // a loading platform bolted to the Rustway's east side: the landing for the roof gap
    B.aabb(60.2, 64.6, L2 - 0.4, L2, 41, 53, M.concreteDark, { uv: 3 });
    for (const [x, z] of [[64, 41.6], [64, 52.4]]) B.cyl(x, 0, z, 0.3, L2 - 0.4, M.rust, { seg: 8 });
    B.aabb(64.45, 64.6, L2, L2 + 0.2, 41, 53, M.hazard, { uv: 1, collide: false });
    B.aabb(95, 105, L3, L3 + 0.45, 46, 48, M.concrete, { uv: 1 });
    for (const z of [46.02, 47.98]) B.rail([V3(95.1, L3 + 0.47, z), V3(104.9, L3 + 0.47, z)], { posts: false, r: 0.05, name: 'Roof Curb' });
    B.ramp(120.5, 47, 7, 1.2, L3, L3 + 2.4, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2, base: L3 });
    // parked cars (ollie them) and a curb on the ground floor, more cars on level 2
    for (const [x, y, z] of [[75, 0, 44], [86, 0, 50.5], [96, 0, 41], [92, L2, 44], [111, L2, 40], [70, L2, 50]]) B.box(x, y, z, 1.8, 1.4, 3.6, M.car, { uv: 4 });
    B.aabb(100, 112, 0, 0.35, 45.5, 46.5, M.concrete, { uv: 1 });
    for (const z of [45.52, 46.48]) B.rail([V3(100.1, 0.37, z), V3(111.9, 0.37, z)], { posts: false, r: 0.05, name: 'Parking Curb' });
    // bay lines on each deck, a neon sign on the south face, arrows on the ramps
    for (const y of [0.02, L2 + 0.01, L3 + 0.01]) for (let x = 70; x < 120; x += 4) B.add(new THREE.PlaneGeometry(0.15, 3).rotateX(-Math.PI / 2), M.white, x, y, 42.5);
    ground(x0, x1, z0, z1, M.concrete, 0.012, 4);
    for (const y of [L2 - T - 0.1, L3 - T - 0.1]) for (let x = 73; x < 120; x += 8) for (const z of [43.5, 50.5]) B.add(new THREE.BoxGeometry(2.4, 0.06, 0.22), M.lamp, x, y, z); // strip lights
    sign('GUTTER GARAGE', '#1d1b22', '#ff4fa3', 94, 5.25, 58.06, 9, 1.4, 0, true);
    sign('UP', '#f2c230', '#1d1b22', 121.9, 1.6, 55.25, 1.6, 0.8, Math.PI / 2, false);
    addDecal(TX.graffiti(6), 66.1, 1.7, 47, 6, 2.4, -Math.PI / 2);
  }

  // ------------------------------------------------------------ The Starlite Drive-In (west strip, beside the Galleria)
  // A dead drive-in cinema: six rows of car humps to pump and hop, a giant screen with a bank at its base
  // (bank-to-wallride), a snack bar you can ramp onto, and a projector wire rail strung down over the humps.
  {
    const x0 = -125, x1 = -103, z0 = -58, z1 = 44, xc = (x0 + x1) / 2;
    ground(x0, x1, z0, z1, M.asphalt, 0.01, 6);
    // the screen: a tall wall facing the lot, on a dark frame
    B.aabb(x0 + 1, x1 - 1, 0, 9, -57.4, -56.6, M.dark, { uv: 3, tags: { screen: true } });
    sign('NOW SHOWING  ·  REBOUND', '#f4f1ea', '#2a2530', xc, 5.2, -56.58, 18, 7, 0, false);
    for (const x of [x0 + 2, xc, x1 - 2]) B.aabb(x - 0.2, x + 0.2, 0, 9.4, -58.6, -57.4, M.dark, { uv: 2, collide: false });
    B.ramp(xc, -54.8, 10, 1.8, 0, 1.6, Math.PI, M.concreteDark, { uv: 3 }); // bank into the screen's base
    // car humps: back-to-back banks across the lot
    for (const z of [-44, -34, -24, -14, -4, 6]) {
      B.ramp(xc, z - 1.5, 8.5, 1.5, 0, 0.6, 0, M.concrete, { uv: 3 }); B.ramp(xc, z + 1.5, 8.5, 1.5, 0, 0.6, Math.PI, M.concrete, { uv: 3 });
      B.add(new THREE.PlaneGeometry(17, 0.3).rotateX(-Math.PI / 2), M.yellow, xc, 0.615, z); // painted crest
      for (const x of [x0 + 1.4, x1 - 1.4]) { B.cyl(x, 0, z, 0.08, 1.2, M.metal, { seg: 6 }); B.box(x, 1.2, z, 0.5, 0.35, 0.3, M.trimRed, { collide: false }); } // speaker posts
    }
    // snack bar / projection booth, with a ramp up its south side and ledges round the roof
    const sh = 3.2;
    B.aabb(-120, -108, 0, sh, 16, 30, M.f3, { uv: 4 });
    B.ramp(-114, 33, 5.8, 3, 0, sh, Math.PI, M.concreteDark, { uv: 3 });
    for (const [a, b, c, d] of [[-120, -119.7, 16, 30], [-108.3, -108, 16, 30]]) B.aabb(a, b, sh, sh + 0.5, c, d, M.concrete, { uv: 1 });
    B.rail([V3(-119.85, sh + 0.54, 16.4), V3(-119.85, sh + 0.54, 29.8)], { posts: false, r: 0.05, name: 'Snack Bar Ledge' });
    B.rail([V3(-108.15, sh + 0.54, 16.4), V3(-108.15, sh + 0.54, 29.8)], { posts: false, r: 0.05, name: 'Snack Bar Ledge' });
    sign('SNACK BAR', '#b8433a', '#ffd23f', -114, 2.3, 15.97, 6, 1.1, Math.PI, true);
    B.add(new THREE.BoxGeometry(1.2, 0.8, 1.2), M.dark, -117.5, sh + 0.4, 18); // the projector, aimed at the screen
    // the projector wire: from a pole on the booth roof, down over three rows of humps
    B.cyl(-114, sh, 16.6, 0.12, 1.5, M.dark, { seg: 8 }); B.cyl(-114, 0, -9, 0.12, 1.4, M.dark, { seg: 8 });
    B.rail([V3(-114, sh + 1.3, 17), V3(-114, 1.4, -9)], { posts: false, r: 0.06, name: 'Projector Wire', mat: M.pipeRust });
    // marquee by the south entrance
    sign('STARLITE DRIVE-IN', '#1d1b22', '#ff4fa3', -105.5, 4.6, 40, 8, 1.4, -Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.3, 5.2, 0.3), M.dark, -105.4, 2.6, 36.4); B.add(new THREE.BoxGeometry(0.3, 5.2, 0.3), M.dark, -105.4, 2.6, 43.6);
    // a chain-link fence along the Galleria side, with gaps at both ends
    B.aabb(x1 - 0.2, x1, 0, 1.6, -50, 34, M.metal, { uv: 2 });
  }

  // ------------------------------------------------------------ Freeway to Nowhere (south-west corner)
  // An unfinished elevated highway stub: a 34 m on-ramp climbs west to a 5 m deck that just stops, with a
  // vert quarter where the road should go on. Guard rails run the full length. Under the deck, locals
  // poured a DIY spot: a concrete hump and a manual pad between the pillars.
  {
    const z0 = 108, z1 = 116, FH = 5, T = 0.6;
    B.ramp(-73, 112, 4, 17, 0, FH, -Math.PI / 2, M.concreteDark, { uv: 4 }); // on-ramp, x -56 → -90
    B.aabb(-118, -90, FH - T, FH, z0, z1, M.concreteDark, { uv: 4 });
    for (const x of [-94, -102, -110, -114.5]) for (const z of [109, 115]) B.cyl(x, 0, z, 0.5, FH - T, M.concrete, { seg: 12 });
    for (const z of [z0 + 0.3, z1 - 0.3]) {
      B.aabb(-117.9, -90, FH, FH + 0.8, z - 0.2, z + 0.2, M.concrete, { uv: 2 }); // jersey barrier on the deck
      B.rail([V3(-56.6, 0.85, z), V3(-90, FH + 0.85, z), V3(-117.7, FH + 0.85, z)], { posts: false, r: 0.06, name: 'Guard Rail' }); // one rail, ramp to road's end
      for (let x = -59; x > -90; x -= 3) { const h = (-56.6 - x) / 33.4 * FH; B.add(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), B.railMat, x, h + 0.42, z); } // posts up the ramp
    }
    B.ramp(-116.4, 112, 3.6, 1.6, FH, FH + 3.2, -Math.PI / 2, M.concrete, { profile: 'quarter', uv: 2, base: FH }); // the end of the road
    for (let x = -92; x > -116; x -= 4) B.add(new THREE.PlaneGeometry(2, 0.2).rotateX(-Math.PI / 2), M.white, x, FH + 0.01, 112);
    // overhead sign gantry
    B.box(-100, FH + 0.8, z0 + 0.3, 0.3, 4.6, 0.3, M.dark, { collide: false }); B.box(-100, FH + 0.8, z1 - 0.3, 0.3, 4.6, 0.3, M.dark, { collide: false });
    B.box(-100, FH + 5.2, 112, 0.4, 0.3, 8, M.dark, { collide: false });
    sign('ROAD ENDS  ·  NO EXIT', '#2f6a3a', '#f4f1ea', -99.78, FH + 4.4, 112, 6, 1.3, Math.PI / 2, false);
    // the DIY underneath
    B.ramp(-101.6, 112, 3, 1.4, 0, 0.9, -Math.PI / 2, M.concrete, { uv: 2 }); B.ramp(-104.4, 112, 3, 1.4, 0, 0.9, Math.PI / 2, M.concrete, { uv: 2 }); // a hump across the lane
    B.aabb(-97.5, -93, 0, 0.32, 110.8, 113.2, M.concrete, { uv: 1 });
    for (const z of [110.82, 113.18]) B.rail([V3(-97.4, 0.34, z), V3(-93.1, 0.34, z)], { posts: false, r: 0.05, name: 'DIY Ledge' });
    addDecal(TX.graffiti(2), -110, 2.2, 108.98, 3, 2, Math.PI);
    addDecal(TX.graffiti(8), -94, 2.2, 115.02, 3, 2, 0);
    sign('FREEWAY TO NOWHERE', '#1d1b22', '#ffd23f', -54, 2.6, 106, 6.5, 1.1, Math.PI / 2, true);
    B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.1, 1.3, 103); B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.1, 1.3, 109);
  }

  // ------------------------------------------------------------ The Box Yard (stacked containers, east strip)
  // Shipping containers by the east wall: ramp onto a long one-high row, a plank ramp up its back to a
  // two-high, two-wide stack, and a crane cable rail that runs from the stack top down to the street.
  {
    const ct = (c) => wmat(TX.get('metal'), c);
    const CH = 2.6, cols = [ct(0xe0705a), ct(0x5ab8b0), ct(0xf2c860), ct(0x9aa3ad), ct(0x7a8ad8), ct(0xd8905a)];
    const box = (x0, x1, y0, z0, z1, m) => { B.aabb(x0, x1, y0, y0 + CH, z0, z1, m, { uv: 2 }); B.aabb(x0 + 0.05, x1 - 0.05, y0 + CH, y0 + CH + 0.04, z0 + 0.05, z1 - 0.05, M.dark, { uv: 1, collide: false }); };
    // row A: three containers end to end along x, one high
    for (let i = 0; i < 3; i++) box(100 + i * 5.4, 105.4 + i * 5.4, 0, 22.75, 25.25, cols[i]);
    for (let i = 0; i < 3; i++) box(100 + i * 5.4, 105.4 + i * 5.4, 0, 20.25, 22.75, cols[i + 3]); // two deep
    B.ramp(102.7, 27.65, 1.25, 2.4, 0, CH, Math.PI, M.ply, { uv: 1 }); // up onto row A from the south
    B.ramp(112.1, 24, 1.25, 4.1, CH, CH * 2, Math.PI / 2, M.ply, { uv: 1, base: CH }); // plank ramp up to the stack
    // row B: two wide, two high, five long (z -4.75..25.25)
    for (let i = 0; i < 5; i++) for (const [xa, xb] of [[116.2, 118.7], [118.7, 121.2]]) { box(xa, xb, 0, -4.75 + i * 6, 1.25 + i * 6, cols[(i + (xa > 117 ? 1 : 0)) % 6]); box(xa, xb, CH, -4.75 + i * 6, 1.25 + i * 6, cols[(i + 3) % 6]); }
    // loose containers to hop between
    box(102.75, 105.25, 0, -1, 5, cols[1]); box(105, 111, 0, -7.25, -4.75, cols[2]); box(105, 111, CH, -7.25, -4.75, cols[0]);
    // the crane: legs, a beam, and a cable rail from the stack top down to the street
    for (const z of [7.5, 12.5]) { B.box(100, 0, z, 0.6, 12, 0.6, M.yellow, {}); B.box(124.4, 0, z, 0.6, 12, 0.6, M.yellow, { collide: false }); B.box(112.2, 12, z, 25, 0.8, 0.8, M.yellow, { collide: false, uv: 2 }); }
    B.box(116.4, 11.2, 10, 1.6, 0.8, 5.8, M.dark, { collide: false }); // trolley
    B.rail([V3(116.4, CH * 2 + 0.9, 10), V3(99, 1.0, 10)], { posts: false, r: 0.06, name: 'Crane Cable', mat: M.dark });
    B.cyl(99, 0, 10, 0.15, 1.0, M.dark, { seg: 8 });
    B.add(new THREE.CylinderGeometry(0.05, 0.05, 5.4, 6), M.dark, 116.4, CH * 2 + 3.5, 10); // hoist line
    sign('BOX YARD', '#2f8a8a', '#fff3dc', 100, 4.2, 25.3, 5, 1, 0, true);
  }

  // ------------------------------------------------------------ the district tunnels
  // Z-shaped: west leg A (x 118..138, z 111..119), middle leg B (x 130..138, z 111..135), east leg C
  // (x 130..156, z 127..135). One copy sits here, one at the district's offset; crossing z 123 in leg B
  // swaps copies (js/districts.js). Here leg C is a dead end; over there leg A is. sz = -1 mirrors the
  // tunnel north of the city (z -135..-111) for Coyote Dam.
  const tunnel = (ox, here, sz = 1, sx = 1) => {
    const H = 6, X = (x) => ox + sx * x, Z = (z) => sz * z, lo = (a, b) => Math.min(a, b), hi = (a, b) => Math.max(a, b);
    const box = (a, b, y0, y1, c, d, mat, o) => B.aabb(lo(X(a), X(b)), hi(X(a), X(b)), y0, y1, lo(Z(c), Z(d)), hi(Z(c), Z(d)), mat, o);
    const W = (a, b, c, d) => box(a, b, 0, H, c, d, M.concreteDark, { uv: 3 });
    W(118, 138.6, 110.4, 111); W(118, 130, 119, 119.6); W(129.4, 130, 119.6, 135.6); W(138, 138.6, 111, 127);
    W(138, 156.6, 126.4, 127); W(130, 156.6, 135, 135.6);
    if (here) W(156, 156.6, 127, 135); else W(117.4, 118, 111, 119);
    box(118, 156.6, H, H + 0.6, 110.4, 135.6, M.concreteDark, { uv: 4, collide: false });
    ground(lo(X(117), X(158)), hi(X(117), X(158)), lo(Z(109), Z(137)), hi(Z(109), Z(137)), M.asphalt, 0.012, 6);
    for (const [x, z] of [[122, 115], [128, 115], [134, 115], [134, 121], [134, 125], [134, 131], [140, 131], [146, 131], [152, 131]]) B.add(new THREE.BoxGeometry(1.8, 0.06, 0.3), M.lamp, X(x), H - 0.05, Z(z));
    for (const [x, yaw] of [[129.9, Math.PI / 2], [138.1, -Math.PI / 2]]) B.add(new THREE.PlaneGeometry(6, 0.5), M.yellow, X(x), 1.2, Z(123), yaw * sx); // a painted band at the midpoint
    addDecal(TX.graffiti(sz > 0 ? 6 : sx > 0 ? 8 : 2), X(138.05), 2.6, Z(117), 6, 2.4, -Math.PI / 2 * sx);
    // skateable insides (identical in both copies): banks on the outside of both bends, wall pipes to grind
    B.ramp(X(137.3), Z(115), 4, 0.7, 0, 1.0, sx * Math.PI / 2, M.concrete, { uv: 1 });
    B.ramp(X(134), Z(134.3), 4, 0.7, 0, 1.0, sz > 0 ? 0 : Math.PI, M.concrete, { uv: 1 });
    B.rail([V3(X(119), 0.9, Z(111.4)), V3(X(129), 0.9, Z(111.4))], { posts: false, r: 0.08, name: 'Tunnel Pipe', mat: M.pipeRust });
    B.rail([V3(X(139), 0.9, Z(127.4)), V3(X(155), 0.9, Z(127.4))], { posts: false, r: 0.08, name: 'Tunnel Pipe', mat: M.pipeRust });
    for (const x of [121, 127, 141, 147, 153]) B.add(new THREE.BoxGeometry(0.12, 0.5, 0.25), M.dark, X(x), 0.65, Z(x < 130 ? 111.2 : 127.2)); // pipe brackets
  };
  tunnel(0, true); tunnel(800, false);
  tunnel(0, true, -1); tunnel(1600, false, -1);
  tunnel(0, true, -1, -1); tunnel(-800, false, -1, -1);
  tunnel(0, true, 1, -1); tunnel(-1600, false, 1, -1);
  sign('TUNNEL  →  SALTWATER PIER', '#1d1b22', '#3ff2d6', 117.9, 7.2, 115, 8, 1.2, -Math.PI / 2, true);
  sign('←  TUNNEL TO SCRAP CITY', '#1d1b22', '#ffd23f', 957.5, 7.2, 131, 8, 1.2, Math.PI / 2, true);
  sign('TUNNEL  →  COYOTE DAM', '#1d1b22', '#ff8a2f', 117.9, 7.2, -115, 8, 1.2, -Math.PI / 2, true);
  sign('←  TUNNEL TO SCRAP CITY', '#1d1b22', '#ffd23f', 1757.5, 7.2, -131, 8, 1.2, Math.PI / 2, true);
  sign('MISSION HILL  ←  TUNNEL', '#1d1b22', '#ff4fa3', -117.9, 7.2, -115, 8, 1.2, Math.PI / 2, true);
  sign('TUNNEL TO SCRAP CITY  →', '#1d1b22', '#ffd23f', -957.5, 7.2, -131, 8, 1.2, -Math.PI / 2, true);
  sign('TUNNEL TO SCRAP CITY  →', '#1d1b22', '#ffd23f', -1757.5, 7.2, 131, 8, 1.2, -Math.PI / 2, true);
  // the south-west mouth is under the Freeway to Nowhere's dead end: its sign hangs off the deck's south face
  sign('JUNCTION YARD  ←  TUNNEL', '#1d1b22', '#ff8a2f', -108, 3.55, 116.06, 7, 1.0, 0, false);
  for (let i = 0; i < 5; i++) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, -66 - i * 7, 0.02, 117.6, Math.PI / 2); // along the freeway's south side to the south-west tunnel
  buildYard(scene, cw, B, M, { ground, sign, addDecal });
  for (let i = 0; i < 5; i++) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, -114, 0.02, -80 - i * 6, 0); // up the lane to the north-west tunnel
  buildHill(scene, cw, B, M, { ground, sign, addDecal });
  for (let i = 0; i < 6; i++) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, 92 + i * 4, 0.02, 110 + i * 0.8, -1.2); // road arrows to the mouth
  for (let i = 0; i < 5; i++) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, 120, 0.02, -80 - i * 6, 0); // up the lane to the north tunnel
  buildPier(scene, cw, B, M, { ground, sign, addDecal });
  buildCanyon(scene, cw, B, M, { ground, sign, addDecal });

  // ------------------------------------------------------------ The Spillway (storm ditch, south edge)
  // A 120 m sunken storm ditch: steep concrete banks both sides, a flat bottom, rounded ends. Drop in off
  // any lip. A hump in the middle, a low rail on the floor, a footbridge across with rails, and a culvert.
  {
    const x0 = -50, x1 = 70, z0 = 106, z1 = 120, D = -2.4, bw = 2.0, xc = (x0 + x1) / 2;
    cw.pits.push({ x0, x1, z0, z1, y: D });
    ground(x0, x1, z0, z1, M.concreteDark, D, 4);
    B.ramp(xc, z0 + bw, (x1 - x0) / 2, bw, D, 0, Math.PI, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(xc, z1 - bw, (x1 - x0) / 2, bw, D, 0, 0, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(x0 + bw, (z0 + z1) / 2, (z1 - z0) / 2, bw, D, 0, -Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    B.ramp(x1 - bw, (z0 + z1) / 2, (z1 - z0) / 2, bw, D, 0, Math.PI / 2, M.concrete, { profile: 'quarter', uv: 3, coping: false });
    // the hump: two short banks back to back across the floor
    B.ramp(0, 113, 5, 1.4, D, D + 0.7, Math.PI / 2, M.concrete, { uv: 2 }); B.ramp(2.8, 113, 5, 1.4, D, D + 0.7, -Math.PI / 2, M.concrete, { uv: 2 });
    // a low flat bar on the floor and a culvert mouth in the north bank
    B.rail([V3(-34, D + 0.5, 113), V3(-14, D + 0.5, 113)], { name: 'Ditch Rail', postStep: 2.5 });
        B.add(new THREE.CircleGeometry(0.9, 16), M.dark, 28, D + 1.25, 107.05, 0, -0.5); B.add(new THREE.TorusGeometry(0.95, 0.14, 6, 18), M.concrete, 28, D + 1.25, 107.1, 0, -0.5);
    // footbridge across at x 40, 1.2 m above the street, ramps up on each side, rails both edges
    const fy = 1.2;
    B.aabb(38.2, 41.8, fy - 0.3, fy, 105, 121, M.metal, { uv: 2 });
    B.ramp(40, 102.5, 1.8, 2.5, 0, fy, 0, M.metal, { uv: 2 }); B.ramp(40, 123.5, 1.8, 2.5, 0, fy, Math.PI, M.metal, { uv: 2 });
    for (const x of [38.3, 41.7]) B.rail([V3(x, fy + 0.9, 105.2), V3(x, fy + 0.9, 120.8)], { name: 'Footbridge Rail', postBase: fy, postStep: 2 });
    for (const z of [108.6, 117.4]) B.cyl(40, D, z, 0.3, fy - D - 0.3, M.dark, { seg: 8 });
    // lamps along the north lip, the sign, some paint on the banks
    for (let x = -40; x <= 60; x += 20) { B.box(x + 3, 0, 103.4, 0.2, 4.6, 0.2, M.dark, {}); B.add(new THREE.SphereGeometry(0.28, 10, 8), M.lamp, x + 3, 4.7, 103.4); }
    sign('THE SPILLWAY', '#1d1b22', '#3ff2d6', -52.5, 2.8, 102, 6, 1.1, Math.PI / 4, true);
    B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -54.6, 1.3, 99.9); B.add(new THREE.BoxGeometry(0.25, 2.6, 0.25), M.dark, -50.4, 1.3, 104.1);
    addDecal(TX.graffiti(7), -20, D + 1.0, z1 - 1.0, 7, 1.8, Math.PI, -0.75);
    addDecal(TX.graffiti(4), 52, D + 1.0, z0 + 1.0, 7, 1.8, 0, 0.75);
  }

  // ------------------------------------------------------------ the Playground lot
  const px0 = -118, px1 = -68, pz0 = 48, pz1 = 98;
  B.aabb(px0, px1, 0, 3, pz0, pz0 + 0.6, M.rust, { uv: 3 }); B.aabb(px0, px1, 0, 3, pz1 - 0.6, pz1, M.rust, { uv: 3 });
  B.aabb(px0, px0 + 0.6, 0, 3, pz0, pz1, M.rust, { uv: 3 });
  B.aabb(px1 - 0.6, px1, 0, 3, pz0, 66, M.rust, { uv: 3 }); B.aabb(px1 - 0.6, px1, 0, 3, 78, pz1, M.rust, { uv: 3 });
  ground(px0, px1, pz0, pz1, M.dirt, 0.01, 6);
  sign('THE PLAYGROUND', '#1d1b22', '#ffd23f', px1 + 0.4, 4.6, 72, 9, 1.4, Math.PI / 2, true);
  B.add(new THREE.BoxGeometry(0.5, 6, 0.5), M.dark, px1, 3, 66); B.add(new THREE.BoxGeometry(0.5, 6, 0.5), M.dark, px1, 3, 78);
  // road markings guiding there
  for (let i = 0; i < 10; i++) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, -30 - i * 4, 0.02, 40 + i * 3.2, -0.9);

  // ------------------------------------------------------------ skyline / far dressing (no collision)
  // Merged into a handful of draw calls: unlit, fogged towers with lit windows,
  // rooftop water tanks and antennas, and a few neon billboards.
  const farTex = TX.get('farwin');
  const farMats = [0x6a5880, 0x7c6488, 0x564a70].map((c) => new THREE.MeshBasicMaterial({ color: c, map: farTex, fog: true }));
  const roofMat = new THREE.MeshBasicMaterial({ color: 0x3a3050, fog: true });
  const neonCols = [0xff4fa3, 0x3ff2d6, 0xffd23f];
  const farGeos = [[], [], []], roofGeos = [], neonGeos = [[], [], []];
  const boxUV = (geo, w, h, d) => {
    const uv = geo.attributes.uv; // faces: +x -x +y -y +z -z, 4 verts each
    const dims = [[d, h], [d, h], null, null, [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      if (!dims[f]) { uv.setXY(i, 0.5, 0.985); continue; }
      uv.setXY(i, uv.getX(i) * dims[f][0] / 8, uv.getY(i) * Math.floor(dims[f][1] / 8) + 0.0);
    }
  };
  for (let i = 0; i < 52; i++) {
    const a = i / 52 * Math.PI * 2 + r() * 0.05, d = 160 + r() * 45, w = 12 + Math.floor(r() * 3) * 6, h = 24 + Math.floor(r() * 7) * 8;
    const x = Math.cos(a) * d, z = Math.sin(a) * d, rot = r() * Math.PI;
    if (Math.hypot(Math.abs(x) - 140, Math.abs(z) - 123) < 40) continue; // keep the tunnels' surroundings clear
    const geo = new THREE.BoxGeometry(w, h, w); boxUV(geo, w, h, w);
    geo.rotateY(rot).translate(x, h / 2 - 2, z); farGeos[i % 3].push(geo);
    const top = h - 2;
    if (r() < 0.45) { // stepped crown
      const w2 = w * 0.6, h2 = 8;
      const g2 = new THREE.BoxGeometry(w2, h2, w2); boxUV(g2, w2, h2, w2); g2.rotateY(rot).translate(x, top + h2 / 2, z); farGeos[(i + 1) % 3].push(g2);
    } else if (r() < 0.5) { // water tank
      roofGeos.push(new THREE.CylinderGeometry(2, 2, 3.5, 10).translate(x + 2, top + 3.2, z));
      roofGeos.push(new THREE.ConeGeometry(2.3, 1.5, 10).translate(x + 2, top + 5.6, z));
      for (const [ox, oz] of [[-1.3, -1.3], [1.3, 1.3], [-1.3, 1.3], [1.3, -1.3]]) roofGeos.push(new THREE.BoxGeometry(0.3, 1.5, 0.3).translate(x + 2 + ox, top + 0.75, z + oz));
    }
    if (r() < 0.35) roofGeos.push(new THREE.CylinderGeometry(0.25, 0.4, 12, 6).translate(x - w * 0.2, top + 6, z - w * 0.2));
    if (r() < 0.22) { // neon billboard facing the city centre
      const bw = w * 0.8, bg = new THREE.BoxGeometry(bw, 3.2, 0.4);
      bg.rotateY(Math.atan2(-x, -z)).translate(x - Math.cos(a) * (w / 2 + 0.3), top - 6, z - Math.sin(a) * (w / 2 + 0.3));
      neonGeos[i % 3].push(bg);
    }
  }
  const farGroup = new THREE.Group(); scene.add(farGroup);
  farGeos.forEach((l, i) => { if (l.length) farGroup.add(new THREE.Mesh(mergeGeos(l), farMats[i])); });
  if (roofGeos.length) farGroup.add(new THREE.Mesh(mergeGeos(roofGeos), roofMat));
  neonGeos.forEach((l, i) => { if (l.length) farGroup.add(new THREE.Mesh(mergeGeos(l), new THREE.MeshBasicMaterial({ color: neonCols[i], fog: false }))); });
  farGroup.traverse((o) => { o.matrixAutoUpdate = false; });
  // edge buildings so the bounds read as city blocks
  const edges = [[-128, -60, 130, 138], [-60, 40, 130, 138], [40, 128, 130, 138], [130, 138, -109, 109], [-138, -130, -109, 109]]; // gaps round the tunnels
  edges.forEach(([x0, x1, z0, z1], i) => B.aabb(x0, x1, 0, 14 + (i % 3) * 5, z0, z1, [M.f2, M.f4, M.f1][i % 3], { uv: 8, collide: false }));

  const meshes = B.finish(!opts.low);
  return { builder: B, mats: M, decals, meshes };
}
