// SCRAP CITY — handcrafted vertical slice. Every structure is a route:
// plaza → stairs & handrails → terrace → fire escape → rooftops & pipe rails
// → drainage canal skatepark; west to the Gutterglow Galleria; east to the
// construction tower; south to the Clank junkyard and the Playground lot.
import THREE from './three.js';
import { Builder, mergeGeos, bakeGroup, railMaterial } from './builder.js';
import * as TX from './textures.js';
import { world as wmat, toon } from './materials.js';
import { rng } from './util.js';
import { buildPier } from './pier.js';
import { buildCanyon } from './canyon.js';
import { buildHill } from './hill.js';
import { buildYard } from './yard.js';
import { buildFlats } from './flats.js';
import { buildWorks } from './works.js';
import { DISTRICTS, MOUTHS } from './districts.js';
import { buildStreets } from './streets.js';
import { buildSpots } from './spots.js';
import { buildAreas } from './areas.js';
import { buildPlaza } from './plaza.js';
import { buildReservoir } from './reservoir.js';
import { buildDIY } from './diy.js';
import { dressWall, signBody, trimMat } from './detail.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildWorld(scene, cw, opts = {}) {
  const B = new Builder(scene, cw);
  const r = rng(77);
  // shop-row facades: the lit windows are an emissive map, bright enough to bloom
  const fmat = (name) => { const t = TX.get(name), m = wmat(t, 0xffffff, { emissive: 0xffffff, emissiveMap: t.userData.glow }); m.emissiveIntensity = 1.7; return m; };
  // HDR colour for things that are lights: over 1.0, so the post pass blooms them
  const hdr = (hex, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
  const M = {
    asphalt: wmat(TX.get('asphalt'), 0xffffff, { wet: true }), asphaltDry: wmat(TX.get('asphalt')), concrete: wmat(TX.get('concrete')), concreteDark: wmat(TX.get('concrete'), 0x9a96a0),
    brick: wmat(TX.get('brick')), f1: fmat('facade'), f2: fmat('facade2'), f3: fmat('facade3'), f4: fmat('facade4'),
    metal: wmat(TX.get('metal')), rust: wmat(TX.get('rust')), wood: wmat(TX.get('wood')), ply: wmat(TX.get('plywood')),
    dirt: wmat(TX.get('dirt')), tile: wmat(TX.get('tile')), hazard: wmat(TX.get('hazard')), canal: wmat(TX.get('canal')),
    grass: wmat(TX.get('grass')), car: wmat(TX.get('car')), roof: wmat(TX.get('rooftar'), 0xffffff, { wet: true }),
    pool: wmat(TX.get('concrete'), 0x9fdcef), poolDeep: wmat(TX.get('concrete'), 0x6fb8d8),
    trimRed: toon(0xb8433a), trimTeal: toon(0x2f8a8a), trimCream: toon(0xe8d8b0), dark: toon(0x2a2530), yellow: toon(0xf2c230),
    pipe: railMaterial(), pipeRust: toon(0xb5652e), white: toon(0xf4f1ea), neonPink: hdr(0xff4fa3, 2.4),
    neonTeal: hdr(0x3ff2d6, 2.2), neonYel: hdr(0xffd23f, 2.0),
    glass: new THREE.MeshLambertMaterial({ color: 0x8fd0e8, transparent: true, opacity: 0.35 }),
    water: null, lamp: hdr(0xffe0a0, 3.2),
  };
  M.ply.userData.frame = true; // skate ramps in plywood get a kick plate and edge trim (Builder.rampFrame)
  B.railMat = M.pipe;
  const decals = new THREE.Group(); scene.add(decals);
  const addDecal = (tex, x, y, z, w, h, yaw = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.set(x, y, z); m.rotation.set(rx, yaw, 0, 'YXZ'); decals.add(m); return m;
  };
  // signs have a body (js/detail.js): a framed box behind the face, bolts, and a neon tube on lit ones
  const SM = { frame: trimMat(0x2a2530), bolt: trimMat(0xcfd4da) }, tubes = new Map();
  const sign = (text, bg, fg, x, y, z, w, h, yaw = 0, glow = false, o = {}) => {
    if (o.frame !== false) signBody(B, SM, x, y, z, w, h, yaw, glow ? (tubes.get(fg) || tubes.set(fg, Object.assign(hdr(fg, 2.2), { userData: { noShadow: true } })).get(fg)) : null);
    const t = TX.signTexture(text, bg, fg, 512, Math.round(512 * h / w));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.7, 1.7, 1.7) }) : new THREE.MeshLambertMaterial({ map: t }));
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
  // The street is one texture over 300 m, so its repeat shows. Each asphalt patch is cut into 6 m cells with
  // a slow wash of vertex colour (lighter, darker, a little warmer or cooler) laid over it by world position.
  const vhash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return (vhash(xi, zi) * (1 - u) + vhash(xi + 1, zi) * u) * (1 - v) + (vhash(xi, zi + 1) * (1 - u) + vhash(xi + 1, zi + 1) * u) * v; };
  const asphaltVC = wmat(TX.get('asphalt'), 0xffffff, { vc: true, wet: true });
  const street = (x0, x1, z0, z1) => {
    const nx = Math.max(1, Math.round((x1 - x0) / 6)), nz = Math.max(1, Math.round((z1 - z0) / 6));
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, -0.006, (z0 + z1) / 2); // a hair under the paving laid on it
    const P = g.attributes.position, u = g.attributes.uv, col = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i);
      u.setXY(i, x / 6, -z / 6);
      const a = vnoise(x / 34, z / 34) * 0.65 + vnoise(x / 11 + 9, z / 11 + 4) * 0.35, w = vnoise(x / 50 + 30, z / 50 + 17) - 0.5;
      const k = 0.78 + a * 0.42;
      col[i * 3] = k * (1 + w * 0.14); col[i * 3 + 1] = k; col[i * 3 + 2] = k * (1 - w * 0.14);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, asphaltVC); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = -2; scene.add(m); // drawn first, so paving wins any depth tie
  };
  street(-150, 82, -62, 150); street(102, 150, -62, 150);
  street(82, 102, -62, 70); street(82, 102, 94, 150);
  street(-150, 150, -150, -90); street(-150, 94, -90, -78); street(125.6, 150, -90, -78); street(94, 125.6, -90, -88.6); // (carved round the Old Reservoir: js/reservoir.js)
  street(-150, -90, -78, -62); street(90, 94, -78, -62); street(125.6, 150, -78, -62);
  // ---- district grounds: each part of town has its own surface (visual only; the ground is still flat)
  const G = { cobble: wmat(TX.get('cobble')), pavers: wmat(TX.get('pavers')), skate: wmat(TX.get('skatecrete')), gravel: wmat(TX.get('gravel')), scrap: wmat(TX.get('scrapdirt')) };
  ground(-126, 94, -90, -78.05, G.cobble, 0.012, 5);        // the old quay north of the canal
  ground(94, 126, -90, -88.6, G.cobble, 0.012, 5);           // (the strip past the reservoir wall)
  ground(-58, 58, -36, -26.02, G.pavers, 0.007, 4);          // shop-row sidewalk
  ground(30.02, 48, -26, 30, G.pavers, 0.007, 4);            // the walk round the skatepark
  ground(19, 47.6, -15, 16, G.skate, 0.016, 6);              // skatepark slab
  ground(49, 96, -30, 30, G.gravel, 0.012, 11);              // construction site
  ground(97, 126, -31, 31, G.gravel, 0.012, 11);             // the strip round the Big Half
  ground(70, 98, 31.5, 57, wmat(TX.get('dirt'), 0xb09a80), 0.012, 7); // Grimlamp's dirt lot
  ground(-19, 39, 43, 95, G.scrap, 0.012, 7);                // Clank junkyard
  // kerbs: a pale stone edge where the sidewalk meets the street
  for (const [x0, x1, z] of [[-58, 58, -36.1], [-126, 126, -78.2]]) B.add(new THREE.PlaneGeometry(x1 - x0, 0.3).rotateX(-Math.PI / 2), M.white, (x0 + x1) / 2, 0.02, z);
  // main road: solid edge lines and three crosswalks (the centre dashes are below)
  for (const z of [-51, -61]) B.add(new THREE.PlaneGeometry(240, 0.18).rotateX(-Math.PI / 2), M.white, 0, 0.015, z);
  // flat decals share one material per texture and are merged into one mesh each at the end
  const gdecals = new THREE.Group(), flatMats = new Map();
  const flat = (tex, x, z, w, d, yaw = 0, y = 0.022) => {
    let mat = flatMats.get(tex); if (!mat) { mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); flatMats.set(tex, mat); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.position.set(x, y, z); m.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ'); gdecals.add(m);
  };
  for (const x of [-64, 0, 64]) flat(TX.get('crosswalk'), x, -56, 7, 9, Math.PI / 2);
  // street furniture underfoot: manholes, drain grates by the kerb, oil stains where things park
  for (const [x, z] of [[-40, -56], [24, -56], [88, -56], [-104, -30], [-8, 36], [56, 36], [112, 50], [-60, 100], [-110, 20], [60, -84], [-70, -84], [118, -10]]) flat(TX.get('manhole'), x, z, 1.5, 1.5, x * 0.37);
  for (const [x, z, yaw] of [[-48, -50.6, 0], [-16, -50.6, 0], [16, -50.6, 0], [48, -50.6, 0], [80, -61.4, 0], [-80, -61.4, 0], [-59, 14, Math.PI / 2], [41, 40, 0]]) flat(TX.get('grate'), x, z, 1.4, 0.7, yaw);
  for (const [x, z, s] of [[-44, 28, 5], [-50, 34, 4], [8, 60, 6], [30, 78, 5], [-6, 86, 4], [66, 14, 5], [-30, 112, 6], [28, 110, 5], [104, 20, 4], [-100, -40, 5], [74, 46, 6], [-92, 40, 4]]) flat(TX.get('oilstain'), x, z, s, s, x + z);
  // weeds at the foot of the city walls and along the junkyard and construction fences
  const weedMat = new THREE.MeshLambertMaterial({ map: TX.get('weeds'), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  const weedRun = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.PlaneGeometry(len, 0.7);
    const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len / 8 + x0 * 0.13 + z0 * 0.07);
    const m = new THREE.Mesh(g, weedMat); m.position.set((x0 + x1) / 2, 0.35, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); gdecals.add(m);
  };
  weedRun(-125.7, -125.7, 125.7, -125.7); weedRun(-125.7, 125.7, 125.7, 125.7); weedRun(-125.7, -125.7, -125.7, 125.7); weedRun(125.7, -125.7, 125.7, 125.7);
  weedRun(-20.3, 43, -20.3, 95); weedRun(40.3, 43, 40.3, 95); weedRun(-19, 96.3, 39, 96.3); weedRun(47.7, 10, 47.7, 31); weedRun(47.7, -31, 47.7, -10); weedRun(48, 31.3, 96, 31.3);
  weedRun(-118.3, 48, -118.3, 98); weedRun(-118, 98.3, -68, 98.3);
  bakeGroup(gdecals); scene.add(gdecals);
  // plaza paving
  ground(-30, 30, -26, 30, M.concrete, 0.01, 4);
  ground(-58, -30, -30, 40, M.concrete, 0.008, 5);
  // painted road lines
  for (let x = -120; x < 120; x += 8) B.add(new THREE.PlaneGeometry(3, 0.25).rotateX(-Math.PI / 2), M.white, x, 0.015, -56);
  cw.pits.push({ x0: -90, x1: 90, z0: -78, z1: -62, y: -4 });
  // world bounds
  for (const [x, z, w, d] of [[0, -128, 260, 4], [0, 128, 260, 4]]) B.box(x, -5, z, w, 40, d, null, { tags: { noCam: true, noCling: true } });
  // east and west bounds, open where a district tunnel leaves the city (js/districts.js MOUTHS)
  for (const side of [-1, 1]) {
    const gaps = MOUTHS.filter((m) => m.sx === side).map((m) => [m.z - 4, m.z + 4]).sort((a, b) => a[0] - b[0]);
    let z = -130;
    for (const [a, b] of [...gaps, [130, 130]]) { if (a > z) B.aabb(side * 128 - 2, side * 128 + 2, -5, 35, z, a, null, { tags: { noCam: true, noCling: true } }); z = b; }
  }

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
  const glow = hdr(0xffe35a, 1.8), glowPink = hdr(0xff4fa3, 2.4);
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
  const poolMat = new THREE.MeshBasicMaterial({ map: TX.get('lightpool'), color: new THREE.Color(1.0, 0.72, 0.4).multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  const poolGeo = new THREE.CircleGeometry(6.5, 24);
  const lamp = (x, z, h = 5) => {
    B.add(new THREE.CylinderGeometry(0.09, 0.14, h, 8), M.dark, x, h / 2, z);
    B.add(new THREE.SphereGeometry(0.35, 12, 8), M.lamp, x, h + 0.1, z);
    B.add(new THREE.ConeGeometry(0.5, 0.4, 8), M.dark, x, h + 0.45, z);
    // a warm pool of light on the ground under the lamp, and a soft halo round the bulb
    const pool = new THREE.Mesh(poolGeo, poolMat); pool.rotation.x = -Math.PI / 2; pool.position.set(x, cw.ground(x, z, 2, { normal: V3() }).y + 0.04, z); pool.renderOrder = 2; scene.add(pool);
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
  // 3D trim over the painted windows (js/detail.js): sills, hoods, floor bands, quoins, a drainpipe, AC units
  const FM = { sill: trimMat(0xd9cfc0), quoin: trimMat(0xcabfae), plinth: M.concreteDark, pipe: toon(0x4a4f57), pipeDark: trimMat(0x2a2530), ac: toon(0xc9cdd2), acGrille: trimMat(0x2a2530) };
  const TR = { cream: trimMat(0xe8d8b0), teal: trimMat(0x2f8a8a), red: trimMat(0xb8433a) };
  // a south-facing (+z) wall from x0 to x1 at z; skip rectangles are in world x and height
  const dressSouth = (x0, x1, z, H, trim, seed, skip = [], o = {}) => dressWall(B, { ...FM, trim }, { o: V3(x0, 0, z), t: V3(1, 0, 0), n: V3(0, 0, 1), L: x1 - x0, H, seed, skip: skip.map(([a, b, c, d]) => [a - x0, b - x0, c, d]), ...o });
  const b1 = building(-50, -26, -50, -36, 9, M.f1);
  const b2 = building(-22, -3, -50, -36, 6.5, M.f2, M.roof, M.trimTeal);
  const b3 = building(3, 22, -50, -36, 8, M.f3, M.roof, M.trimRed);
  const b4 = building(26, 50, -50, -36, 7, M.f4);
  // (a drainpipe at each end: Kip can climb them to the roofs)
  const ends = (L) => ({ pipeAt: [0.45, L - 0.45] });
  dressSouth(-50, -26, -36, 9, TR.cream, 1, [[-42.5, -33.5, 3.0, 5.6]], { top: b1, ...ends(24) });
  dressSouth(-22, -3, -36, 6.5, TR.teal, 2, [[-20.5, -8.5, 2.5, 6.5]], { top: b2, ...ends(19) });
  dressSouth(3, 22, -36, 8, TR.red, 3, [], { top: b3, ...ends(19) });
  dressSouth(26, 50, -36, 7, TR.cream, 4, [[30.5, 41.5, 3.0, 5.3]], { top: b4, ...ends(24) });
  // the backs, on the canal side, and the two ends of the row
  for (const [x0, x1, H, t] of [[-50, -26, 9, TR.cream], [-22, -3, 6.5, TR.teal], [3, 22, 8, TR.red], [26, 50, 7, TR.cream]]) dressWall(B, { ...FM, trim: t }, { o: V3(x1, 0, -50), t: V3(-1, 0, 0), n: V3(0, 0, -1), L: x1 - x0, H, seed: x1 + 90, pipe: false, simple: true });
  dressWall(B, { ...FM, trim: TR.cream }, { o: V3(50, 0, -36), t: V3(0, 0, -1), n: V3(1, 0, 0), L: 14, H: 7, seed: 61, pipe: false, simple: true }); dressWall(B, { ...FM, trim: TR.cream }, { o: V3(-50, 0, -50), t: V3(0, 0, 1), n: V3(-1, 0, 0), L: 14, H: 9, seed: 62, pipe: false, simple: true });
  // awnings over shopfronts (also bounceable roofs for jumping)
  const awning = (x, z, w, y, mat) => B.ramp(x, z + 0.9, w / 2, 0.9, y, y + 0.5, Math.PI, mat, { uv: 1 });
  awning(-38, -36, 8, 3.2, M.trimRed); awning(36, -36, 10, 3.0, M.trimTeal);
  sign('SPROCKET DELI', '#2a2530', '#ffd23f', -38, 4.8, -35.9, 8, 1.2, 0, true);
  (cw.flickers ||= []).push(sign('NITE OWL ARCADE', '#1a1030', '#ff4fa3', 36, 4.4, -35.9, 9, 1.3, 0, true)); // stutters now and then (js/ambient.js)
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
  B.box(-15, b2, -46, 2.4, 1.1, 1.6, M.metal); B.box(-19, b2, -41, 1.6, 1.1, 1.6, M.metal); // (kept clear of the Opening Line)
  B.box(30, b4, -44, 2.4, 1.1, 1.6, M.metal); B.box(44, b4, -40, 3, 1.4, 3, M.glass, { tags: {} }); // skylight
  B.rail([V3(-27, b1 + 0.25, -43), V3(-21, b2 + 0.25, -43)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  B.rail([V3(-4, b2 + 0.25, -40), V3(4, b3 + 0.25, -40)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  B.rail([V3(21, b3 + 0.25, -46), V3(27, b4 + 0.25, -46)], { posts: false, r: 0.09, mat: M.pipeRust, name: 'Steam Pipe' });
  // roof-edge ledges are grindable along the front
  for (const [x0, x1, h] of [[-49.5, -26.5, b1], [-21.5, -3.5, b2], [3.5, 21.5, b3], [26.5, 49.5, b4]]) cw.addRail([V3(x0, h, -35.75), V3(x1, h, -35.75)], { name: 'Roof Ledge' });
  // billboard on B3 (wallride surface) with a hiding spot behind
  B.aabb(5, 20, b3, b3 + 5, -44.4, -44, M.dark);
  const bb = addDecal(TX.graffiti(2), 12.5, b3 + 1.75, -43.97, 9.6, 3.2);
  sign('MOXIE COLA', '#ff4fa3', '#fff6dc', 12.5, b3 + 5.15, -43.94, 14.6, 2.3, 0, true); sign('IT BOUNCES BACK!', '#fff3dc', '#d8327e', 12.5, b3 + 3.6, -43.93, 9.4, 0.8, 0);
  for (const x of [6, 12.5, 19]) B.add(new THREE.CylinderGeometry(0.12, 0.12, 2), M.dark, x, b3 + 1, -44.8);
  // KIP'S HOME: the hideout behind the Moxie Cola billboard, where the game starts. A mattress under a tarp,
  // a crate for a table, a lantern, a string of lights, the broken half-board Moxie eats, and a Concrete
  // Crown flyer taped to the back of the sign. Looks only (nothing to bump into on the Opening Line).
  {
    const hx = 20.6, hy = b3;
    const mattress = toon(0x6a8fbf), pillow = toon(0xe8d8b0), tarp = toon(0xb08a5a), blanket = toon(0xc0503a);
    B.add(new THREE.BoxGeometry(1.25, 0.22, 2.1), mattress, hx + 0.3, hy + 0.11, -46.9);
    B.add(new THREE.BoxGeometry(0.9, 0.14, 0.45), pillow, hx + 0.3, hy + 0.29, -46.05, 0.1);
    B.add(new THREE.BoxGeometry(1.2, 0.08, 1.2), blanket, hx + 0.3, hy + 0.26, -47.4, 0.15);
    // a cardboard-box wall at the head of the bed
    B.add(new THREE.BoxGeometry(1.4, 0.9, 0.5), tarp, hx + 0.3, hy + 0.45, -45.55, 0.05);
    // crate table, lantern, tape deck, cans
    B.add(new THREE.BoxGeometry(0.8, 0.6, 0.6), M.wood, 19.2, hy + 0.3, -45.4, 0.2);
    B.add(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 10), M.dark, 19.0, hy + 0.74, -45.35);
    B.add(new THREE.SphereGeometry(0.1, 10, 8), M.lamp, 19.0, hy + 0.73, -45.35);
    B.add(new THREE.BoxGeometry(0.42, 0.2, 0.16), M.trimRed, 19.45, hy + 0.7, -45.45, 0.3);
    for (const [cx, cz] of [[18.3, -45.3], [18.5, -45.65], [21.6, -49.3]]) B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.17, 8), M.neonPink, cx, hy + 0.085, cz);
    // the half-board: a snapped deck with one truck left
    B.add(new THREE.BoxGeometry(0.24, 0.04, 0.5), M.ply, 21.4, hy + 0.32, -49.35, 0.3, -0.9);
    B.add(new THREE.BoxGeometry(0.2, 0.05, 0.05), M.pipe, 21.45, hy + 0.25, -49.5, 0.3, -0.9);
    // string lights from the billboard's east leg to the back corner
    const a = V3(19, hy + 2.6, -44.8), c = V3(21.9, hy + 1.6, -49.9);
    for (let i = 0; i <= 9; i++) { const t = i / 9, q = a.clone().lerp(c, t); q.y -= Math.sin(t * Math.PI) * 0.45; B.add(new THREE.SphereGeometry(0.06, 6, 5), i % 2 ? M.neonYel : M.neonPink, q.x, q.y, q.z); }
    // the Crown flyer on the back of the sign, and Kip's tag
    addDecal(TX.signTexture('CONCRETE CROWN', '#ffd23f', '#2a2530', 512, 160), 16.4, hy + 1.8, -44.43, 2.4, 0.75, Math.PI);
    addDecal(TX.graffiti(4), 10.5, hy + 1.6, -44.43, 4.6, 2.3, Math.PI);
  }
  // KIP'S CHUTE: a plywood drop-in ramp Kip nailed together from B2's roof down to the terrace, with a pipe
  // rail down its east side. The Opening Line rolls down it.
  B.ramp(-6.5, -31.6, 1.6, 4.1, 1.6, b2, Math.PI, M.ply, { uv: 3 });
  B.add(new THREE.BoxGeometry(0.12, 0.25, 8.5), M.hazard, -8.12, (1.6 + b2) / 2 + 0.06, -31.6, 0, Math.atan2(b2 - 1.6, 8.2));
  B.add(new THREE.BoxGeometry(0.12, 0.25, 8.5), M.hazard, -4.88, (1.6 + b2) / 2 + 0.06, -31.6, 0, Math.atan2(b2 - 1.6, 8.2));
  B.rail([V3(-5.7, b2 + 0.35, -35.4), V3(-5.7, 1.95, -27.6)], { posts: false, r: 0.07, mat: M.pipeRust, name: 'Chute Rail' });
  for (const z of [-34, -31.6, -29.2]) { const y = 1.6 + (b2 - 1.6) * (z + 27.5) / -8.2; B.add(new THREE.CylinderGeometry(0.05, 0.05, 0.4), M.dark, -5.7, y + 0.18, z); }
  addDecal(TX.signTexture("KIP'S CHUTE", '#2a2530', '#ffd23f', 512, 128), -8.19, 4.3, -34, 2.6, 0.65, -Math.PI / 2);

  // ROOFTOPS: the shop-row roofs are where a new game starts, so they're built up: brick parapets along the
  // back (grindable), vents, chimneys, dishes and an antenna; Cal's pigeon coop on B1 under a big SCRAP CITY
  // neon frame; a small skate spot on B4 (quarter pipe, flat rail, kicker); string lights across the alleys.
  // The Opening Line's corridor (B3 behind the billboard, B2 from the gap to the chute) is kept clear.
  {
    const roofs = [[-50, -26, b1], [-22, -3, b2], [3, 22, b3], [26, 50, b4]];
    const cap = toon(0xb8aca0), vent = toon(0x8a929a), red = toon(0xb8433a);
    for (const [x0, x1, h] of roofs) {
      B.box((x0 + x1) / 2, h, -50.1, x1 - x0 + 0.6, 0.45, 0.35, M.brick, { uv: 2 });
      B.add(new THREE.BoxGeometry(x1 - x0 + 0.7, 0.08, 0.45), cap, (x0 + x1) / 2, h + 0.49, -50.1);
      cw.addRail([V3(x0 - 0.1, h + 0.53, -50.1), V3(x1 + 0.1, h + 0.53, -50.1)], { name: 'Parapet' });
    }
    // outer side parapets
    for (const [x, h, z0, z1] of [[-50.15, b1, -49.9, -36.3], [50.15, b4, -49.9, -36.3]]) {
      B.box(x, h, (z0 + z1) / 2, 0.35, 0.45, z1 - z0, M.brick, { uv: 2 });
      B.add(new THREE.BoxGeometry(0.45, 0.08, z1 - z0 + 0.1), cap, x, h + 0.49, (z0 + z1) / 2);
      cw.addRail([V3(x, h + 0.53, z0), V3(x, h + 0.53, z1)], { name: 'Parapet' });
    }
    // mushroom vents and pipe stacks
    for (const [x, z, h] of [[-34, -38.5, b1], [-28, -46.5, b1], [-20, -48.4, b2], [-17.5, -37.4, b2], [16, -38, b3], [20.8, -40.8, b3], [33, -49, b4], [47, -37.4, b4]]) {
      B.add(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 10), vent, x, h + 0.35, z);
      B.add(new THREE.CylinderGeometry(0.38, 0.3, 0.22, 12), vent, x, h + 0.78, z);
    }
    // brick chimneys (solid)
    for (const [x, z, h] of [[-48, -38, b1], [-30.5, -49, b1]]) { B.box(x, h, z, 0.9, 1.6, 0.9, M.brick, { uv: 2 }); B.add(new THREE.BoxGeometry(1.05, 0.12, 1.05), cap, x, h + 1.66, z); }
    // satellite dishes
    for (const [x, z, h, yaw] of [[-27.4, -47.6, b1, 2.4], [-21, -44.5, b2, 1.9]]) {
      B.add(new THREE.CylinderGeometry(0.05, 0.05, 0.8), M.dark, x, h + 0.4, z);
      B.add(new THREE.SphereGeometry(0.55, 14, 6, 0, Math.PI * 2, 0, 0.9), M.white, x, h + 0.95, z, yaw, -1.1);
    }
    // radio mast on B3 with a red beacon
    B.add(new THREE.CylinderGeometry(0.05, 0.08, 4.2, 6), M.dark, 21.2, b3 + 2.1, -37);
    B.add(new THREE.SphereGeometry(0.12, 8, 6), hdr(0xff3020, 3), 21.2, b3 + 4.25, -37);
    // skylight on B3 (solid, low; clear of the pipe line along z -40)
    B.box(16.5, b3, -41.6, 2.6, 0.45, 1.8, M.metal, { uv: 1 }); B.add(new THREE.BoxGeometry(2.3, 0.06, 1.5), M.glass, 16.5, b3 + 0.48, -41.6);
    // Cal's pigeon coop on B1: a plywood box on legs with a wire front
    B.box(-38, b1, -48.4, 3.2, 0.25, 1.6, M.wood, { uv: 1 });
    B.add(new THREE.BoxGeometry(3, 1.4, 1.4), M.ply, -38, b1 + 0.95, -48.4);
    B.add(new THREE.BoxGeometry(3.3, 0.12, 1.8), red, -38, b1 + 1.72, -48.4, 0, 0.12);
    for (let i = 0; i < 6; i++) B.add(new THREE.BoxGeometry(0.04, 1.2, 0.04), M.dark, -39.3 + i * 0.52, b1 + 0.95, -47.68);
    cw.add({ type: 'box', x: -38, z: -48.4, y0: b1, y1: b1 + 1.75, hx: 1.6, hz: 0.8, yaw: 0, tags: {} });
    // the SCRAP CITY neon frame on B1, facing the plaza
    const neonTex = TX.signTexture('SCRAP CITY', '#140c24', '#ffd23f', 1024, 220);
    const neon = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.4), new THREE.MeshBasicMaterial({ map: neonTex, color: new THREE.Color(1.6, 1.6, 1.6) }));
    neon.position.set(-38, b1 + 3.2, -42.2); scene.add(neon);
    B.add(new THREE.BoxGeometry(11.4, 2.8, 0.2), M.dark, -38, b1 + 3.2, -42.35);
    for (const x of [-42.5, -33.5]) { B.add(new THREE.CylinderGeometry(0.1, 0.1, 2.0), M.dark, x, b1 + 1.0, -42.4); cw.add({ type: 'cyl', x, z: -42.4, y0: b1, y1: b1 + 2, r: 0.15, tags: {} }); }
    // B4 roof park: quarter pipe on the east edge, a flat rail and a kicker
    B.ramp(48.9, -43, 5, 0.65, b4, b4 + 1.3, Math.PI / 2, M.ply, { profile: 'quarter' }); // depth = height: vertical at the lip, so airs come straight back down
    B.rail([V3(31, b4 + 0.5, -41.5), V3(40, b4 + 0.5, -41.5)], { name: 'Roof Rail', postBase: b4 });
    B.ramp(33, -46.5, 1.1, 0.9, b4, b4 + 0.6, Math.PI / 2, M.ply, { uv: 1 });
    addDecal(TX.signTexture('ROOF PARK', '#2a2530', '#3ff2d6', 512, 128), 38, b4 + 0.012, -38.2, 4, 1, 0, -Math.PI / 2);
    // string lights across the three alleys
    const string = (x0, x1, y, z, n = 9) => {
      for (let i = 0; i <= n; i++) { const t = i / n; B.add(new THREE.SphereGeometry(0.08, 6, 5), i % 3 === 0 ? M.neonPink : i % 3 === 1 ? M.neonYel : M.neonTeal, x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * 0.6, z); }
      B.add(new THREE.CylinderGeometry(0.012, 0.012, x1 - x0), M.dark, (x0 + x1) / 2, y - 0.3, z, 0, 0, Math.PI / 2);
    };
    for (const z of [-38.5, -42.5]) { string(-3, 3, 5.6, z); string(-26, -22, 6.2, z, 7); string(22, 26, 6.0, z, 7); }
    // alley floor: bin bags, a crate stack, a puddle
    const bag = toon(0x2a2a32);
    for (const [x, z] of [[2.2, -44.8], [2.4, -45.6], [-23.2, -38.5], [24.6, -49], [25, -48.2]]) B.add(new THREE.SphereGeometry(0.45, 10, 8), bag, x, 0.32, z, r() * 3, 0, 0, 1, 0.75, 1);
    for (const [x, y, z] of [[-24.5, 0, -44], [-24.5, 0.8, -44.2], [23.2, 0, -39]]) B.box(x, y, z, 0.8, 0.8, 0.8, M.wood, { uv: 1 });
    addDecal(TX.get('oilstain'), 0.6, 0.012, -40.5, 2.6, 1.6, 0, -Math.PI / 2);
  }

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
  B.aabb(90, 94, -4, 1, -80, -72.6, M.concreteDark); B.aabb(90, 94, -4, 1, -67.4, -60, M.concreteDark); // the outflow pipe opens through it (js/reservoir.js) B.aabb(-94, -90, -4, 1, -80, -60, M.concreteDark);
  const pipeRing = new THREE.Mesh(new THREE.TorusGeometry(3, 0.5, 10, 24), M.concreteDark); pipeRing.position.set(89.9, -1.5, -70); pipeRing.rotation.y = Math.PI / 2; scene.add(pipeRing);
  const pipeHole = new THREE.Mesh(new THREE.CircleGeometry(3, 24), M.dark); pipeHole.position.set(89.85, -1.5, -70); pipeHole.rotation.y = -Math.PI / 2; scene.add(pipeHole); cw.pipeHole = pipeHole;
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
  // goo-hook gantry: an old sign gantry across the canal. Sticky Moxie swings from its hooks
  // (and crawls along under the beam). Hooks hang at y 6.45.
  const gooKnob = toon(0x9be22d, { emissive: 0x1f4a08 });
  const hook = (x, y, z, top) => {
    B.add(new THREE.CylinderGeometry(0.035, 0.035, top - y - 0.15, 6), M.dark, x, (top + y + 0.15) / 2, z);
    B.add(new THREE.TorusGeometry(0.2, 0.05, 6, 14), M.pipe, x, y + 0.05, z);
    B.add(new THREE.SphereGeometry(0.17, 12, 8), gooKnob, x, y - 0.12, z);
    cw.anchors.push(V3(x, y, z));
  };
  for (const z of [-59.6, -80.4]) B.box(-20, 0, z, 0.6, 7.2, 0.6, M.hazard, { uv: 1 });
  B.aabb(-20.35, -19.65, 7.2, 7.7, -80.7, -59.3, M.metal, { uv: 2 });
  for (const z of [-64, -70, -76]) hook(-20, 6.45, z, 7.2);
  sign('GOO-WAY · SWING AT OWN RISK', '#f2c230', '#1a1030', -20, 7.45, -59.25, 4.2, 0.45, 0);

  // north of the canal: warehouses form the skyline wall
  for (let i = 0; i < 6; i++) {
    const x0 = -110 + i * 38; const h = 10 + (i % 3) * 4;
    B.aabb(x0, x0 + 34, 0, h, -112, -90, [M.f1, M.f2, M.f4][i % 3], { uv: 8 });
    B.aabb(x0 - 0.3, x0 + 34.3, h, h + 0.4, -112.3, -89.7, M.roof);
    // the bay doors, the two big graffiti pieces and the Moxie Cola mural stay bare
    const bays = [-96, -66, -8, 12, 58, 96].map((x) => [x - 3.4, x + 3.6, 0, 5.3]);
    dressSouth(x0, x0 + 34, -90, h, [TR.cream, TR.teal, TR.red][i % 3], 10 + i, [...bays, [-47.5, -32.5, 0.5, 7.5], [22.5, 37.5, 0.5, 7.5], [100, 112, 0.5, 6]], { simple: true, quoins: false, top: h + 0.4 });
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
  // the bank: the deck's whole west side, from the plaza straight up onto the deck and into the drop-in. It used to
  // be a 2.8 m wall with a narrow stair-ramp at one end, right where the skatepark marker pointed, and a new player
  // rode into it. (The GUTTER piece moved round to the deck's north end.)
  B.ramp(17.8, 0, 8, 2.7, 0, 2.8, Math.PI / 2, M.ply);
  addDecal(TX.graffiti(6), 21.7, 1.4, -8.01, 2.3, 1.0, Math.PI);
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
  // a crossbeam over the skylight and three goo hooks on chains: swing the atrium mezzanine to mezzanine
  B.aabb(-80.25, -79.75, mh - 0.4, mh, -6, 6, M.metal, { uv: 1, collide: false });
  for (const z of [-11, 0, 11]) hook(-80, 10.6, z, z === 0 ? mh - 0.4 : mh);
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
  B.ramp(10, 92.0, 9, 2.5, 0, 3.2, 0, M.dirt, { profile: 'quarter', uv: 3 }); // (its lip stands 0.5 m off the fence: Kip's shoulder caught the fence and popped him out early)
  // tire stacks
  for (const [x, z] of [[0, 78], [2, 80], [18, 50], [-4, 70]]) for (let i = 0; i < 3; i++) B.cyl(x, i * 0.4, z, 0.6, 0.4, M.dark, { seg: 12, collide: i === 2 ? true : false, cr: 0.65 });
  // the crusher (tape on top)
  B.aabb(24, 30, 0, 4.5, 74, 80, M.hazard, { uv: 3 }); B.aabb(23, 31, 4.5, 5.5, 73, 81, M.metal, { uv: 2 });
  B.rail([V3(-2, 0.8, 66), V3(12, 0.8, 66)], { name: 'Bumper Rail' });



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
    B.ramp((x0 + x1) / 2, sz - 1.1, 6, 1.1, fy, sh, 0, M.pool, { profile: 'quarter', uv: 2, coping: false, tags: { openBack: true } });
    B.ramp((x0 + x1) / 2, sz + 1.1, 6, 1.1, fy, sh, Math.PI, M.pool, { profile: 'quarter', uv: 2, coping: false, tags: { openBack: true } });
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

  // ------------------------------------------------------------ the district tunnels
  // Z-shaped: west leg A (x 118..138, z 111..119), middle leg B (x 130..138, z 111..135), east leg C
  // (x 130..156, z 127..135). One copy sits here, one at the district's offset; crossing z 123 in leg B
  // swaps copies (js/districts.js). Here leg C is a dead end; over there leg A is. sz = -1 mirrors it in z,
  // sx = -1 in x; cz slides the city's copy along the edge (Kip & Moxie's Rail Yard fills the south-east
  // corner, so the pier tunnel leaves further north; the Rust Flats tunnel leaves the west edge mid-way).
  const tunnel = (ox, here, sz = 1, sx = 1, cz = 0) => {
    const H = 6, X = (x) => ox + sx * x, Z = (z) => sz * z + (here ? cz : 0), lo = (a, b) => Math.min(a, b), hi = (a, b) => Math.max(a, b);
    const box = (a, b, y0, y1, c, d, mat, o) => B.aabb(lo(X(a), X(b)), hi(X(a), X(b)), y0, y1, lo(Z(c), Z(d)), hi(Z(c), Z(d)), mat, o);
    const W = (a, b, c, d) => box(a, b, 0, H, c, d, M.concreteDark, { uv: 3 });
    W(118, 138.6, 110.4, 111); W(118, 130, 119, 119.6); W(129.4, 130, 119.6, 135.6); W(138, 138.6, 111, 127);
    W(138, 156.6, 126.4, 127); W(130, 156.6, 135, 135.6);
    if (here) W(156, 156.6, 127, 135); else W(117.4, 118, 111, 119);
    box(118, 156.6, H, H + 0.6, 110.4, 135.6, M.concreteDark, { uv: 4, collide: false });
    ground(lo(X(117), X(158)), hi(X(117), X(158)), lo(Z(109), Z(137)), hi(Z(109), Z(137)), M.asphaltDry, 0.012, 6); // under a roof: no puddles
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
  for (const D of DISTRICTS.slice(1)) if (!D.gate) { tunnel(0, true, D.sz, D.sx || 1, D.cz || 0); tunnel(D.ox, false, D.sz, D.sx || 1); }
  // signs over each mouth, and one at the far end pointing home
  const SIGN = { pier: ['TUNNEL  →  SALTWATER PIER', '#3ff2d6'], canyon: ['TUNNEL  →  COYOTE DAM', '#ff8a2f'], hill: ['MISSION HILL  ←  TUNNEL', '#ff4fa3'], yard: ['JUNCTION YARD  ←  TUNNEL', '#ff8a2f'], flats: ['RUST FLATS  ←  TUNNEL', '#ffd23f'] };
  for (const m of MOUTHS) sign(SIGN[m.id][0], '#1d1b22', SIGN[m.id][1], m.sx * 117.9, 7.2, m.z, 8, 1.2, -m.sx * Math.PI / 2, true);
  for (const D of DISTRICTS.slice(1)) if (D.id !== 'flats' && !D.gate) sign(D.sx === -1 ? 'TUNNEL TO SCRAP CITY  →' : '←  TUNNEL TO SCRAP CITY', '#1d1b22', '#ffd23f', D.ox + (D.sx || 1) * 157.5, 7.2, D.sz * 131, 8, 1.2, (D.sx || 1) * Math.PI / 2, true);
  // road arrows up the lanes to the mouths
  const arrows = (pts) => { for (const [x, z, yaw] of pts) B.add(new THREE.PlaneGeometry(0.5, 2.5).rotateX(-Math.PI / 2), M.yellow, x, 0.02, z, yaw); };
  arrows([0, 1, 2, 3].map((i) => [-114, -80 - i * 6, 0]));            // up the west lane to Mission Hill
  arrows([0, 1, 2, 3].map((i) => [120, -94 - i * 5, 0]));             // up past the warehouses to Coyote Dam
  arrows([0, 1, 2, 3].map((i) => [114, 92 - i * 4, 0]));              // up the lane east of the Deep End to the pier
  arrows([0, 1, 2].map((i) => [-114, 104 + i * 4, 0]));              // the south-west corner, behind the drive-in
  arrows([0, 1, 2].map((i) => [-110 - i * 4, -19, Math.PI / 2]));     // west to Rust Flats
  buildYard(scene, cw, B, M, { ground, sign, addDecal });
  buildHill(scene, cw, B, M, { ground, sign, addDecal });
  buildPier(scene, cw, B, M, { ground, sign, addDecal });
  buildCanyon(scene, cw, B, M, { ground, sign, addDecal });
  buildFlats(scene, cw, B, M, { ground, sign, addDecal });
  const works = buildWorks(scene, cw, B, M, { ground, sign, addDecal, hdr });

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
    let x = Math.cos(a) * d, z = Math.sin(a) * d; const rot = r() * Math.PI;
    // the ring reaches inside the map's square corners: push those towers out past the edge blocks
    const ex = Math.max(Math.abs(x), Math.abs(z)), need = 140 + w * 0.75;
    if (ex < need) { x *= need / ex; z *= need / ex; }
    if (MOUTHS.some((m) => Math.abs(x - m.sx * 140) < 18 + w / 2 && Math.abs(z - m.z - 8 * m.sz) < 22 + w / 2)) continue; // clear of the tunnels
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
  const edges = [[-128, -60, 130, 138], [-60, 40, 130, 138], [40, 128, 130, 138], [130, 138, -109, 69], [130, 138, 97, 109], [-138, -130, -109, -25], [-138, -130, 3, 109]]; // gaps round the tunnels
  edges.forEach(([x0, x1, z0, z1], i) => B.aabb(x0, x1, 0, 14 + (i % 3) * 5, z0, z1, [M.f2, M.f4, M.f1][i % 3], { uv: 8, collide: false }));
  // their inward faces get the window trim too, above the shopfronts (plain boxes: they're far off)
  edges.forEach(([x0, x1, z0, z1], i) => {
    const H = 14 + (i % 3) * 5, trim = [TR.teal, TR.cream, TR.red][i % 3];
    const face = z0 === 130 ? { o: V3(x1, 0, z0), t: V3(-1, 0, 0), n: V3(0, 0, -1), L: x1 - x0 }
      : x0 === 130 ? { o: V3(x0, 0, z0), t: V3(0, 0, 1), n: V3(-1, 0, 0), L: z1 - z0 }
        : { o: V3(x1, 0, z1), t: V3(0, 0, -1), n: V3(1, 0, 0), L: z1 - z0 };
    dressWall(B, { ...FM, trim }, { ...face, H, seed: 20 + i, skip: [[0, face.L, 0, 4.3]], simple: true, ac: false, pipe: false, quoins: false });
  });

  // the streets between the districts (js/streets.js)
  cw.streetProps = buildStreets({ B, M, scene, cw, ground, hdr, sign, poolMat, pavers: G.pavers }).props;

  // the hidden spots (js/spots.js): the Overpass, the Lockup and its water tower, Billboard Row, the Perch
  buildSpots({ B, M, scene, cw, hdr, sign });
  // the Rail Yard, the Starlite Drive-In and the Rooftop Run (js/areas.js)
  // the plaza's furniture: market stalls, planters, a manual pad, picnic tables (js/plaza.js)
  buildPlaza({ B, M, cw, hdr, sign });
  // the Old Reservoir behind the canal's outflow pipe (js/reservoir.js)
  // (its own merged meshes, so it's culled when it's off screen)
  const RB = new Builder(scene, cw); RB.railMat = M.pipe;
  buildReservoir({ B: RB, M, scene, cw, hdr, sign, ground });
  const resMeshes = RB.finish(!opts.low);
  // Grout's DIY: three pours east of the flyover, hidden until poured (js/diy.js)
  const diyMeshes = buildDIY({ scene, cw, M });
  const areaMeshes = buildAreas({ B, M, scene, cw, hdr, sign, ground, shadows: !opts.low });

  const meshes = B.finish(!opts.low).concat(areaMeshes, resMeshes, diyMeshes);
  return { works, builder: B, mats: M, decals, meshes, lights: { lamp: M.lamp, pool: poolMat, facades: [M.f1, M.f2, M.f3, M.f4], far: farMats, neon: [M.neonPink, M.neonTeal, M.neonYel] } };
}
