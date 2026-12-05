// NEW AREAS: three districts built into the city's empty corners and its blank skyline.
//   · THE RAIL YARD (south-east corner, below the Deep End). The Ironworks' old freight siding. A loading
//     platform with a grind edge; two tracks whose rails grind low and fast; a flatcar with a pallet kicker;
//     an open-top gondola you can drop into and skate end to end; three boxcars with ladders and roofs to hop
//     between; and Ironworks No. 9, the last engine, waiting at the buffers. Her cab roof is a hidden spot.
//   · THE STARLITE DRIVE-IN (south-west corner, below the Playground). A dead drive-in: the parking rows are
//     humps you pump over like a pump track, speaker posts you can post-spin on, wrecked cars, a snack bar
//     with a grindable counter, a projection booth whose beam still lights the screen, and the big screen
//     itself: concrete at the bottom for wallrides, and a scaffold and ladder up the back to its top.
//   · THE ROOFTOP RUN (the six warehouses north of the canal). Their roofs step 10, 14, 18 m and again.
//     Plank ramps climb each step up, kickers send you off each step down, and every roof has AC units, a
//     pipe run and a skylight hip to link. The tallest roof has a mini ramp at the top of the world.
// Everything here is part of the merged city meshes; the hidden spots, gaps and stories that go with these
// places are listed in js/spots.js, js/gaps.js and js/lore.js.
import * as THREE from 'three';
import { toon } from './materials.js';
import { Builder } from './builder.js';
import { carGeos, carMats } from './detail.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const YARD = { x0: 62, x1: 125, track1: 111, track2: 118.5, plat: [64, 106, 104.5, 108], car: 4.1 };
export const BOXCARS = [[64, 76], [79, 91], [94, 106]];
export const LOCO = { x0: 109, x1: 122.5, cab0: 118, deck: 1.4, boiler: 3.9, cab: 4.8 };
export const DRIVE = { x0: -106, x1: -64, screen: [-100, -72], sz: 124, sh: 13, rows: [105.5, 112, 118.5], hump: 0.55 };
// the warehouse roofs (js/world.js builds the blocks): x extents and roof heights
export const ROOFS = [[-110, -76, 10.4], [-72, -38, 14.4], [-34, 0, 18.4], [4, 38, 10.4], [42, 76, 14.4], [80, 114, 18.4]];
export const ROOF_Z = [-112.3, -89.7];

export function buildAreas(ctx) {
  const { M, cw, hdr, sign } = ctx;
  const pipes = cw.pipes || (cw.pipes = []);
  const posts = cw.posts || (cw.posts = []);
  const steel = toon(0x3a4250), rustRed = toon(0x8a3a2a), ironGreen = toon(0x2f4a3a), brass = toon(0xc8a040);
  const sleeper = toon(0x4a3a30), cream = toon(0xe8d8b0);
  const ladder = (x, z, y0, y1, along) => { // a visual ladder: two stiles and rungs, along = 'x' | 'z' (which way the rungs run)
    for (const o of [-0.25, 0.25]) B.add(new THREE.BoxGeometry(0.05, y1 - y0, 0.05), M.pipe, x + (along === 'x' ? o : 0), (y0 + y1) / 2, z + (along === 'z' ? o : 0));
    for (let y = y0 + 0.3; y < y1; y += 0.35) B.add(new THREE.BoxGeometry(along === 'x' ? 0.5 : 0.04, 0.04, along === 'z' ? 0.5 : 0.04), M.pipe, x, y, z);
  };

  // each area is its own set of merged meshes, so the camera can cull an area it isn't looking at
  const parts = []; let B = null;
  const part = () => { if (B) parts.push(...B.finish(ctx.shadows !== false)); B = new Builder(ctx.scene, cw); B.railMat = M.pipe; };
  part();
  // ============================================================ THE RAIL YARD
  {
    const { track1, track2, plat } = YARD;
    // the loading platform: a concrete dock with a grindable steel edge and a ramp at each end
    const [px0, px1, pz0, pz1] = plat, ph = 1.2;
    B.aabb(px0, px1, 0, ph, pz0, pz1, M.concrete, { uv: 3 });
    B.aabb(px0, px1, ph - 0.1, ph + 0.02, pz1 - 0.25, pz1, stripeOf(M), { uv: 1, collide: false });
    B.rail([V3(px0 + 0.4, ph + 0.04, pz1 - 0.05), V3(px1 - 0.4, ph + 0.04, pz1 - 0.05)], { posts: false, r: 0.05, name: 'Platform Edge', mat: M.pipe });
    B.ramp(px0 - 2, (pz0 + pz1) / 2, (pz1 - pz0) / 2, 2, 0, ph, Math.PI / 2, M.concrete, { uv: 2 });
    B.ramp(px1 + 1.6, (pz0 + pz1) / 2, (pz1 - pz0) / 2, 1.6, 0, ph, -Math.PI / 2, M.concrete, { uv: 2 });
    for (let x = px0 + 4; x < px1 - 2; x += 9) { B.box(x, ph, pz0 + 0.9, 1.1, 0.9, 1.1, M.wood, { uv: 1 }); } // crates on the dock
    sign('IRONWORKS FREIGHT · YARD 3', '#2f4a3a', '#e8d8b0', (px0 + px1) / 2, 3.3, pz0 + 0.02, 7, 0.9, Math.PI, false);
    B.add(new THREE.BoxGeometry(0.14, 3.0, 0.14), steel, (px0 + px1) / 2 - 3.2, 1.5 + ph, pz0 + 0.2);
    B.add(new THREE.BoxGeometry(0.14, 3.0, 0.14), steel, (px0 + px1) / 2 + 3.2, 1.5 + ph, pz0 + 0.2);
    // two tracks: ballast, sleepers and two grindable rails each
    for (const tz of [track1, track2]) {
      ctx.ground(YARD.x0, YARD.x1, tz - 1.6, tz + 1.6, M.dirt, 0.012, 3);
      for (let x = YARD.x0 + 0.5; x < YARD.x1; x += 1.1) B.add(new THREE.BoxGeometry(0.26, 0.09, 2.5), sleeper, x, 0.05, tz);
      for (const o of [-0.72, 0.72]) {
        B.add(new THREE.BoxGeometry(YARD.x1 - YARD.x0, 0.12, 0.1), steel, (YARD.x0 + YARD.x1) / 2, 0.15, tz + o);
        B.rail([V3(YARD.x0 + 0.2, 0.22, tz + o), V3(YARD.x1 - 0.4, 0.22, tz + o)], { posts: false, r: 0.035, name: 'Track Rail', mat: steel });
      }
      B.box(YARD.x1 - 0.4, 0, tz, 0.6, 1.0, 2.6, rustRed, { uv: 1 }); // buffer stop
    }
    const wheels = (x0, x1, tz, y = 0.42) => { for (const x of [x0 + 1.6, x0 + 2.8, x1 - 2.8, x1 - 1.6]) for (const o of [-0.72, 0.72]) B.add(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 14).rotateX(Math.PI / 2), M.dark, x, y, tz + o); };
    // the flatcar (track 1): a low deck with a pallet kicker on it, and pallets to ride up from the ground
    {
      const x0 = 66, x1 = 78, w = 1.25, top = 1.3;
      B.aabb(x0, x1, 0.85, top, track1 - w, track1 + w, M.wood, { uv: 2 });
      B.aabb(x0, x1, 0.6, 0.85, track1 - w + 0.2, track1 + w - 0.2, M.dark, { uv: 1, collide: false });
      wheels(x0, x1, track1);
      B.ramp(x0 - 1.6, track1, w, 1.6, 0, top, Math.PI / 2, M.ply, { uv: 1 });
      B.ramp(x1 - 1.8, track1, w - 0.15, 1.5, top, top + 0.9, Math.PI / 2, M.ply, { uv: 1 });
    }
    // the gondola (track 1): an open-top car to drop into, a little quarter at each end inside, grindable lips
    {
      const x0 = 82, x1 = 96, w = 1.5, fl = 1.0, wall = 2.3, t = 0.18;
      B.aabb(x0, x1, 0.6, fl, track1 - w, track1 + w, rustRed, { uv: 2 });
      B.aabb(x0, x1, fl, wall, track1 - w, track1 - w + t, rustRed, { uv: 3 });
      B.aabb(x0, x1, fl, wall, track1 + w - t, track1 + w, rustRed, { uv: 3 });
      B.aabb(x0, x0 + t, fl, wall, track1 - w, track1 + w, rustRed, { uv: 2 });
      B.aabb(x1 - t, x1, fl, wall, track1 - w, track1 + w, rustRed, { uv: 2 });
      for (let x = x0 + 1.5; x < x1 - 1; x += 1.8) for (const s of [-1, 1]) B.add(new THREE.BoxGeometry(0.12, wall - fl, 0.08), toon(0x6a2a1e), x, (fl + wall) / 2, track1 + s * (w + 0.03));
      B.ramp(x0 + t + 0.9, track1, w - t, 0.9, fl, fl + 1.0, -Math.PI / 2, M.metal, { profile: 'quarter', uv: 1, coping: false });
      B.ramp(x1 - t - 0.9, track1, w - t, 0.9, fl, fl + 1.0, Math.PI / 2, M.metal, { profile: 'quarter', uv: 1, coping: false });
      for (const s of [-1, 1]) B.rail([V3(x0 + 0.3, wall + 0.03, track1 + s * (w - t / 2)), V3(x1 - 0.3, wall + 0.03, track1 + s * (w - t / 2))], { posts: false, r: 0.05, name: 'Gondola Lip', mat: M.pipe });
      wheels(x0, x1, track1);
      sign('SCRAP ONLY', '#8a3a2a', '#e8d8b0', (x0 + x1) / 2, 1.65, track1 - w - 0.01, 3.4, 0.6, Math.PI, false);
    }
    // three boxcars (track 2) with a ladder at each west end: hop the roofs
    BOXCARS.forEach(([x0, x1], i) => {
      const w = 1.5, y0 = 0.9, top = YARD.car, paint = [toon(0x8a3a2a), toon(0x2f5a7a), toon(0x6a5a2a)][i];
      B.aabb(x0, x1, y0, top, track2 - w, track2 + w, paint, { uv: 3 });
      B.aabb(x0 - 0.05, x1 + 0.05, top, top + 0.12, track2 - w - 0.05, track2 + w + 0.05, M.dark, { uv: 1, collide: false });
      B.aabb(x0 + 0.5, x1 - 0.5, top + 0.12, top + 0.18, track2 - 0.3, track2 + 0.3, M.wood, { uv: 1, collide: false }); // roof walk
      for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.4) for (const s of [-1, 1]) B.add(new THREE.BoxGeometry(0.08, top - y0, 0.06), M.dark, x, (top + y0) / 2, track2 + s * (w + 0.02));
      for (const s of [-1, 1]) B.add(new THREE.BoxGeometry(3.4, 2.6, 0.06), M.dark, (x0 + x1) / 2, 2.4, track2 + s * (w + 0.05)); // sliding doors
      sign(['SCRAP CITY LINE', 'MOXIE COLA · BOTTLES', 'IRONWORKS ORE'][i], '#1d1b22', '#e8d8b0', (x0 + x1) / 2 - 3.8, 3.4, track2 - w - 0.08, 3.6, 0.45, Math.PI, false);
      wheels(x0, x1, track2);
      ladder(x0 - 0.08, track2 + 0.6, 0.3, top + 0.2, 'z');
      pipes.push({ x: x0 - 0.1, z: track2 + 0.6, y0: 0, y1: top + 0.3, top, nx: -1, nz: 0 });
    });
    // Ironworks No. 9: frame with running boards, a cowcatcher you can ride up, the boiler, the stack, the cab
    {
      const { x0, x1, cab0, deck, boiler, cab } = LOCO, tz = track2, w = 1.6;
      B.aabb(x0, x1, 0.75, deck, tz - w, tz + w, M.dark, { uv: 2 });
      B.ramp(x0 - 0.9, tz, w - 0.2, 0.9, 0, deck, Math.PI / 2, steel, { uv: 1 }); // the cowcatcher
      const br = 1.25, by = deck + br;
      B.add(new THREE.CylinderGeometry(br, br, cab0 - x0 - 1.2, 22).rotateZ(Math.PI / 2), ironGreen, (x0 + 1.2 + cab0) / 2, by, tz);
      B.add(new THREE.CylinderGeometry(br + 0.06, br + 0.06, 0.25, 22).rotateZ(Math.PI / 2), brass, x0 + 1.25, by, tz);
      for (const x of [x0 + 3.4, x0 + 5.8]) B.add(new THREE.CylinderGeometry(br + 0.04, br + 0.04, 0.12, 22).rotateZ(Math.PI / 2), brass, x, by, tz);
      B.box((x0 + 1.2 + cab0) / 2, deck, tz, cab0 - x0 - 1.2, boiler - deck, br * 2 - 0.2, null);
      B.cyl(x0 + 2.0, boiler - 0.1, tz, 0.36, 1.3, M.dark, { seg: 12, rTop: 0.5 });
      B.cyl(x0 + 4.6, boiler - 0.15, tz, 0.4, 0.55, brass, { seg: 12 });
      B.add(new THREE.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass, x0 + 4.6, boiler + 0.4, tz);
      B.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12).rotateZ(Math.PI / 2), hdr(0xffe6a0, 2.4), x0 + 1.1, by + 0.7, tz); // headlamp
      B.aabb(cab0, x1, deck, cab - 0.2, tz - w + 0.1, tz + w - 0.1, ironGreen, { uv: 2 });
      B.aabb(cab0 - 0.2, x1 + 0.2, cab - 0.2, cab, tz - w - 0.1, tz + w + 0.1, M.dark, { uv: 1 });
      for (const s of [-1, 1]) B.add(new THREE.PlaneGeometry(1.4, 1.0), toon(0x22324a), cab0 + 1.5, cab - 1.3, tz + s * (w - 0.08), s > 0 ? 0 : Math.PI);
      for (let k = 0; k < 3; k++) for (const s of [-1, 1]) B.add(new THREE.CylinderGeometry(0.65, 0.65, 0.16, 16).rotateX(Math.PI / 2), rustRed, x0 + 2.4 + k * 2.3, 0.65, tz + s * (w - 0.05));
      B.add(new THREE.BoxGeometry(7, 0.1, 0.1), steel, x0 + 4.7, 0.65, tz - w - 0.1);
      sign('IRONWORKS No. 9', '#2f4a3a', '#c8a040', cab0 + 2.4, cab - 1.25, tz + w + 0.02, 2.4, 0.45, 0, false);
      // a step up to the cab from the running board, at the back
      B.box(x1 + 0.55, 0, tz + 1.0, 0.7, 0.7, 1.0, steel, { uv: 1 });
      B.box(x1 + 0.55, 0, tz - 1.0, 0.7, 0.7, 1.0, steel, { uv: 1 });
    }
    // the yard fence along the back and a sign arch at the gate
    B.aabb(YARD.x0, 126, 0, 1.3, 124.3, 124.5, M.metal, { uv: 2 });
    B.rail([V3(YARD.x0, 1.35, 124.4), V3(125.6, 1.35, 124.4)], { posts: false, name: 'Yard Fence' });
  }

  part();
  // ============================================================ THE STARLITE DRIVE-IN
  {
    const { screen: [sx0, sx1], sz, sh, rows, hump } = DRIVE, cx = (sx0 + sx1) / 2;
    // the screen: a concrete wall to 3 m (wallrides), the white screen above it, a scaffold behind
    B.aabb(sx0, sx1, 0, sh, sz - 0.6, sz + 0.6, M.concreteDark, { uv: 4 });
    B.add(new THREE.PlaneGeometry(sx1 - sx0 - 1, sh - 3.6), new THREE.MeshLambertMaterial({ color: 0xe8e4da, emissive: 0x24221f }), cx, (sh + 3) / 2 + 0.1, sz - 0.62, Math.PI);
    sign('INTERMISSION · VISIT THE SNACK BAR', '#1a1030', '#ffd23f', cx, 8.2, sz - 0.65, 18, 3.4, Math.PI, true);
    B.aabb(sx0 - 0.3, sx1 + 0.3, sh, sh + 0.12, sz - 0.7, sz + 0.7, M.dark, { uv: 1, collide: false });
    B.rail([V3(sx0 + 0.3, sh + 0.04, sz), V3(sx1 - 0.3, sh + 0.04, sz)], { posts: false, r: 0.05, name: 'Screen Top', mat: M.pipe });
    // the scaffold: posts and braces behind, a deck at 3 m, crates up to it, a ladder from the deck to the top
    for (let x = sx0 + 1; x <= sx1 - 1; x += 4.5) {
      B.add(new THREE.BoxGeometry(0.18, sh, 0.18), steel, x, sh / 2, sz + 1.3);
      for (let y = 2; y < sh; y += 3.5) B.add(new THREE.BoxGeometry(0.1, 0.1, 0.95), steel, x, y, sz + 0.85);
    }
    for (let y = 3; y < sh; y += 3.5) B.add(new THREE.BoxGeometry(sx1 - sx0 - 2, 0.1, 0.1), steel, cx, y, sz + 1.3);
    B.aabb(cx - 5, cx + 5, 2.85, 3.0, sz + 0.6, sz + 1.7, M.metal, { uv: 2 });
    B.box(cx + 6.4, 0, sz + 1.15, 1.4, 1.5, 1.2, M.wood, { uv: 1 });
    ladder(cx, sz + 0.67, 3.0, sh + 0.2, 'x');
    pipes.push({ x: cx, z: sz + 0.7, y0: 2.6, y1: sh + 0.3, top: sh, nx: 0, nz: 1 });
    // the rows: humps across the lot (pump them on the board), a speaker post on each crest you can spin on
    for (const z of rows) {
      B.ramp(cx, z - 1.1, (sx1 - sx0) / 2 - 2, 1.1, 0, hump, 0, M.asphalt, { uv: 3 });
      B.ramp(cx, z + 1.1, (sx1 - sx0) / 2 - 2, 1.1, 0, hump, Math.PI, M.asphalt, { uv: 3 });
      for (let x = sx0 + 5; x <= sx1 - 5; x += 6) {
        const h = 0.95;
        B.cyl(x, hump - 0.05, z, 0.07, h, M.dark, { seg: 8, cr: 0.12 });
        B.add(new THREE.BoxGeometry(0.42, 0.3, 0.18), steel, x + 0.2, hump + h - 0.15, z);
        posts.push({ x, y: hump + h - 0.05, z, kind: 'speaker' });
      }
    }
    // a few dead cars parked between the rows
    const CM = carMats(hdr), G = carGeos('sedan'), GH = carGeos('hatch');
    for (const [x, z, yaw, p, hatch] of [[-95, 108.75, 0.04, 0xd8483a, false], [-79, 115.25, -0.03, 0x3f7fc4, true], [-88, 115.25, 0.02, 0xe8e1d0, false]]) {
      const geo = hatch ? GH : G;
      for (const [part, m] of [['paint', toon(p)], ['glass', CM.glass], ['chrome', CM.chrome], ['dark', CM.dark], ['head', CM.head], ['tail', CM.tail], ['plate', CM.plate], ['tyre', CM.tyre], ['hub', CM.hub]]) B.add(geo[part], m, x, 0, z, yaw + Math.PI / 2);
      cw.add({ type: 'box', x, z, y0: 0, y1: 1.02, hx: 0.95, hz: 2.15, yaw: yaw + Math.PI / 2, tags: {} });
      const cx2 = x + Math.cos(yaw + Math.PI / 2) * 0 + Math.sin(yaw + Math.PI / 2) * (hatch ? -0.55 : -0.15), cz2 = z + Math.cos(yaw + Math.PI / 2) * (hatch ? -0.55 : -0.15);
      cw.add({ type: 'box', x: cx2, z: cz2, y0: 1.02, y1: 1.64, hx: 0.83, hz: hatch ? 1.5 : 1.1, yaw: yaw + Math.PI / 2, tags: {} });
    }
    // the projection booth: a ramp up its side, its beam reaching across to the screen
    {
      const x0 = -91, x1 = -81, z0 = 98.6, z1 = 101.6, h = 3.6;
      B.aabb(x0, x1, 0, h, z0, z1, cream, { uv: 3 });
      B.aabb(x0 - 0.15, x1 + 0.15, h, h + 0.15, z0 - 0.15, z1 + 0.15, M.trimRed, { uv: 1 });
      B.ramp(x0 - 3, (z0 + z1) / 2, (z1 - z0) / 2, 3, 0, h, Math.PI / 2, M.ply, { uv: 2 });
      B.add(new THREE.PlaneGeometry(1.2, 0.6), toon(0x1d1b22), (x0 + x1) / 2, 2.4, z1 + 0.02);
      const beamLen = sz - z1 - 0.6, beam = new THREE.ConeGeometry(6.5, beamLen, 24, 1, true);
      beam.rotateX(-Math.PI / 2); beam.translate(0, 0, beamLen / 2);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      beamMat.userData.noShadow = true;
      const m = new THREE.Mesh(beam, beamMat); m.position.set((x0 + x1) / 2, 2.4, z1 + 0.05); m.lookAt(cx, 8.2, sz); ctx.scene.add(m);
      sign('PROJECTION', '#b8433a', '#fff3dc', (x0 + x1) / 2, 3.05, z0 - 0.02, 3.2, 0.5, Math.PI, false);
    }
    // the snack bar: a striped awning and a counter that grinds
    {
      const x0 = -72, x1 = -66, z0 = 100.2, z1 = 103.4, h = 3.0;
      B.aabb(x0, x1, 0, h, z0, z1, M.trimCream, { uv: 2 });
      B.aabb(x0 - 0.2, x1 + 0.2, h, h + 0.2, z0 - 0.2, z1 + 0.2, M.trimRed, { uv: 1 });
      B.aabb(x0 + 0.3, x1 - 0.3, 0, 1.05, z1, z1 + 0.6, M.trimRed, { uv: 1 });
      B.rail([V3(x0 + 0.4, 1.09, z1 + 0.58), V3(x1 - 0.4, 1.09, z1 + 0.58)], { posts: false, r: 0.04, name: 'Snack Counter', mat: M.pipe });
      for (let k = 0; k < 6; k++) B.add(new THREE.BoxGeometry(1, 0.08, 1.3), k % 2 ? M.white : M.trimRed, x0 + 0.5 + k, 2.55, z1 + 0.6, 0, -0.35);
      sign('SNACKS', '#ffd23f', '#b8433a', (x0 + x1) / 2, 2.0, z1 + 0.02, 2.6, 0.6, 0, true);
    }
    // the marquee at the gate
    B.cyl(-62.5, 0, 104, 0.18, 7.2, M.dark, { seg: 8, cr: 0.22 });
    B.add(new THREE.BoxGeometry(0.5, 3.0, 6.4), M.dark, -62.5, 6.2, 104);
    sign('STARLITE DRIVE-IN', '#1a1030', '#ff4fa3', -62.22, 6.9, 104, 6, 1.2, Math.PI / 2, true);
    sign('TONIGHT: CLOSED FOREVER', '#f4f1ea', '#1a1030', -62.22, 5.5, 104, 6, 0.8, Math.PI / 2, false);
    for (let k = 0; k < 9; k++) B.add(new THREE.SphereGeometry(0.09, 8, 6), hdr(0xffd060, 2.6), -62.2, 4.75, 101.2 + k * 0.7);
  }

  part();
  // ============================================================ THE ROOFTOP RUN
  {
    const [rz0, rz1] = ROOF_Z, zc = (rz0 + rz1) / 2;
    const plankZ = [-95.5, -106.5], kickZ = [-106.5, -95.5], downZ = -99;
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x8fd0e8, transparent: true, opacity: 0.5 });
    ROOFS.forEach(([x0, x1, top], i) => {
      if (i) part(); // one set of meshes per roof, so roofs off screen are culled
      const cx = (x0 + x1) / 2, seed = i * 7;
      // two AC units with grindable top edges; a raised pipe run; a skylight hip
      for (const [ax, az] of (i === 2 ? [[cx + 7 - (seed % 4), zc - 6]] : [[cx - 9 + (seed % 3), zc + 5], [cx + 7 - (seed % 4), zc - 6]])) {
        B.box(ax, top, az, 2.4, 1.3, 1.6, M.metal, { uv: 2 });
        B.add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 10), M.dark, ax - 0.5, top + 1.33, az);
        B.rail([V3(ax - 1.15, top + 1.33, az + 0.75), V3(ax + 1.15, top + 1.33, az + 0.75)], { posts: false, r: 0.03, name: 'AC Unit', mat: M.pipe });
      }
      B.rail([V3(cx - 12, top + 0.75, rz0 + 1.6), V3(cx + 12, top + 0.75, rz0 + 1.6)], { r: 0.08, name: 'Roof Pipe', mat: M.pipe, postStep: 4, postBase: top });
      if (i !== 2) {
      B.ramp(cx + 2, zc - 1.0, 2.2, 1.0, top, top + 0.5, 0, M.metal, { uv: 1 });
      B.ramp(cx + 2, zc + 1.0, 2.2, 1.0, top, top + 0.5, Math.PI, M.metal, { uv: 1 });
      B.rail([V3(cx - 0.1, top + 0.53, zc), V3(cx + 4.1, top + 0.53, zc)], { posts: false, r: 0.04, name: 'Skylight Hip', mat: M.pipe });
      B.add(new THREE.BoxGeometry(4.2, 0.04, 1.8), glassMat, cx + 2, top + 0.27, zc - 1.0, 0, 0.24);
      }
      // a vent stack and a lit sign frame on every other roof
      B.cyl(cx - 13, top, zc - 4, 0.3, 2.2, M.pipe, { seg: 8 });
      if (i % 2 === 0) { for (const o of [-3, 3]) B.add(new THREE.BoxGeometry(0.15, 3.8, 0.15), steel, cx + o, top + 1.9, rz1 - 0.6); }
      if (i % 2 === 0) sign(['SCRAP CITY TOOL & DIE', 'GOOD BOLTS · NO QUESTIONS', 'IRONWORKS SURPLUS'][i / 2], '#1d1b22', '#ffd23f', cx, top + 3.0, rz1 - 0.55, 6.4, 1.4, 0, true);
      // to the next roof: a plank ramp up, or a kicker off the edge for the drop
      const nxt = ROOFS[i + 1]; if (!nxt) return;
      const [nx0, , ntop] = nxt, edge = x1 + 0.3, nEdge = nx0 - 0.3;
      if (ntop > top) {
        const L = 12, z = plankZ[i % 2];
        B.ramp(nEdge - L / 2, z, 1.4, L / 2, top, ntop, Math.PI / 2, M.wood, { uv: 3 });
        for (const o of [-1.2, 1.2]) B.add(new THREE.BoxGeometry(0.15, ntop - top, 0.15), steel, (edge + nEdge) / 2, (top + ntop) / 2 - 0.4, z + o);
      } else {
        const z = kickZ[i % 2];
        B.ramp(edge - 1.4, z, 1.4, 1.1, top, top + 0.7, Math.PI / 2, M.ply, { uv: 1 });
      }
      // and back the other way off the higher roof
      if (ntop > top) B.ramp(nEdge + 1.4, kickZ[i % 2], 1.4, 1.1, ntop, ntop + 0.7, -Math.PI / 2, M.ply, { uv: 1 });
      else { // a long plank from the lower roof up to this roof's edge
        const L = Math.max(12, (top - ntop) * 2.2);
        B.ramp(edge + L / 2, downZ, 1.4, L / 2, ntop, top, -Math.PI / 2, M.wood, { uv: 3 });
        for (const o of [-1.2, 1.2]) B.add(new THREE.BoxGeometry(0.15, top - ntop, 0.15), steel, (edge + nEdge) / 2, (top + ntop) / 2 - 0.4, downZ + o);
      }
    });
    // the top of the world: a mini ramp and a radio mast on the tallest roof
    const [cx0, cx1, ctop] = ROOFS[2], ccx = (cx0 + cx1) / 2;
    B.ramp(ccx - 6.5, zc + 1, 3.2, 1.3, ctop, ctop + 1.6, -Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.ramp(ccx + 0.5, zc + 1, 3.2, 1.3, ctop, ctop + 1.6, Math.PI / 2, M.ply, { profile: 'quarter', uv: 2 });
    B.cyl(cx0 + 3, ctop, rz0 + 3, 0.12, 9, steel, { seg: 6, cr: 0.2 });
    B.add(new THREE.SphereGeometry(0.22, 10, 8), hdr(0xff3030, 2.6), cx0 + 3, ctop + 9.1, rz0 + 3);
    for (const a of [0, 2.1, 4.2]) B.add(new THREE.CylinderGeometry(0.02, 0.02, 9.6, 4), M.dark, cx0 + 3 + Math.cos(a) * 1.6, ctop + 4.5, rz0 + 3 + Math.sin(a) * 1.6, 0, Math.sin(a) * 0.17, -Math.cos(a) * 0.17);
    sign('TOP OF THE WORLD', '#ff4fa3', '#1a1030', ccx - 3, ctop + 2.6, rz0 + 1.0, 5.2, 0.8, 0, true);
    for (const o of [-2.3, 2.3]) B.add(new THREE.BoxGeometry(0.12, 2.6, 0.12), steel, ccx - 3 + o, ctop + 1.3, rz0 + 0.95);
  }
  part();
  return parts;
}
function stripeOf(M) { return M.hazard; }
