// orbit: a lifted level. Loaded only when the URL names it; reaches the game through ctx.
import * as THREE from 'three';

export function build(ctx) {
  const { COARSE, G, L, M, MH, ORB, PUFF_TEX, SAVE, TEX, box, camera, harbor, hint, lumpGeo, mat, meridian, objective, paintHex, player, rnd, say, scene } = ctx;
  // from prototype/src/levels/54-orbit-orbit-the-second-opinion-flown.js
  {
  camera.far = 30000; camera.near = .3; camera.updateProjectionMatrix(); scene.fog = null; G.gravity = 0;
  harbor.position.set(0, -1500, -600); harbor.scale.setScalar(2.6); meridian.position.set(-520, 140, -1500); meridian.rotation.y = .3; meridian.scale.setScalar(2.2);
  player.h.root.visible = false; G.input = false;
  // the tug: a blunt hull, a skiff on her back, two engines and a lot of patches
  const hullM = mat(TEX.hull, paintHex(), .7, .5), S = ORB.ship = new THREE.Group(); scene.add(S);
  box(3.4, 2.4, 9, hullM, 0, 0, 0, S, 'fit'); box(2.6, 1.4, 2.4, mat(null, 0x15181b, .2, .9), 0, .9, 4.2, S); box(4.6, .3, 3, M.hazard, 0, -1.1, -2, S, .6);
  box(2.4, 1, 3.2, mat(TEX.hull, 0xb0aa8c, .7, .5), 0, 1.7, -1.4, S); // the skiff, strapped on
  ORB.eng = []; for (const sx of [-1.6, 1.6]) { box(1.1, 1.1, 3, M.dark, sx, -.3, -4.6, S); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.4, 2.2, 4), blending: THREE.AdditiveBlending, depthWrite: false })); g.position.set(sx, -.3, -6.3); S.add(g); ORB.eng.push(g); }
  for (const [x, y, z, c] of [[1.8, 0, 3, 0x30ff60], [-1.8, 0, 3, 0xff3020]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3) })); l.position.set(x, y, z); S.add(l); }
  // the Litter: a river of old wreckage, drifting across the drop window
  ORB.debris = []; const dgs = [new THREE.BoxGeometry(1.6, .3, 2.4), new THREE.IcosahedronGeometry(1, 0), new THREE.BoxGeometry(.6, .6, 3)];
  for (let i = 0; i < (COARSE ? 70 : 140); i++) { const m = new THREE.Mesh(dgs[i % 3], mat(TEX.hull, [0x8a8478, 0x6a6e72, 0x9a8a6a][i % 3], .8, .5)); const s = rnd(.8, 3.2); m.scale.setScalar(s);
    m.position.set(rnd(-260, 260), rnd(-60, 60), rnd(-700, -80)); scene.add(m); ORB.debris.push({ m, r: s * 1.1, v: new THREE.Vector3(rnd(4, 11), rnd(-.5, .5), rnd(-1, 1)), spin: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)) }); }
  const job = ORB.job = SAVE.orbitJob || 'window', ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, .5), transparent: true, opacity: .8, fog: false });
  ORB.rings = []; if (job === 'window') for (const [x, y, z] of [[30, 10, -200], [-40, -15, -420], [20, 25, -640]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(12, .5, 8, 40), ringM.clone()); r.position.set(x, y, z); scene.add(r); ORB.rings.push(r); }
  // a dead satellite, three hundred years quiet, and the Concession's buoy to bring it to
  if (job === 'salvage') { const sat = ORB.sat = new THREE.Group(); sat.position.set(160, 30, -520); scene.add(sat); box(2.6, 2.6, 4, mat(TEX.hull, 0xc8c0a0, .4, .8), 0, 0, 0, sat, 'fit');
    for (const sx of [-1, 1]) { const p = box(6, .1, 2.6, new THREE.MeshStandardMaterial({ color: 0x1a2a4a, roughness: .2, metalness: .7 }), sx * 4.4, 0, 0, sat); p.rotation.x = .4; }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 6, 0, Math.PI * 2, 0, .9), mat(null, 0xd8d8d8, .3, .7)); dish.position.z = 2.6; dish.rotation.x = Math.PI / 2; sat.add(dish);
    ORB.cuts = [[-1.3, 0, -2], [1.3, 0, -2], [0, 1.3, 1.5]].map(([x, y, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .8, .3) })); m.position.set(x, y, z); sat.add(m); return { m, done: 0 }; });
    ORB.buoy = new THREE.Mesh(new THREE.TorusGeometry(10, .6, 8, 40), ringM.clone()); ORB.buoy.position.set(0, 0, -40); scene.add(ORB.buoy); }
  // the Spine's docking ring, at Meridian's forward cap
  if (job === 'dock') { ORB.dock = new THREE.Mesh(new THREE.TorusGeometry(9, .5, 8, 40), ringM.clone()); scene.add(ORB.dock); }
  if (job === 'depot') { const d = ORB.depotG = new THREE.Group(); d.position.set(380, -40, -900); scene.add(d); const rock = new THREE.Mesh(lumpGeo(2, .3, 7), mat(null, 0x5a5048, .95, .05)); rock.scale.setScalar(40); d.add(rock);
    for (let i = 0; i < 6; i++) { const m = box(rnd(6, 14), rnd(4, 9), rnd(8, 18), mat(TEX.hull, 0x7a6a52, .8, .5), rnd(-30, 30), rnd(30, 44), rnd(-20, 20), d, 'fit'); m.rotation.y = rnd(0, 3); }
    ORB.dock = new THREE.Mesh(new THREE.TorusGeometry(9, .5, 8, 40), ringM.clone()); ORB.dock.position.set(380, 12, -860); scene.add(ORB.dock); ORB.dockFixed = true; }
  ctx.camPitch = .2; ctx.camYaw = Math.PI;

  }
  // from prototype/src/levels/54-orbit-orbit-the-second-opinion-flown.js
  {
MH.intro = () => { const j = ORB.job; objective({ window: 'Drop window · fly the three markers', salvage: 'A dead satellite · fly to it', dock: 'Meridian · dock at the Spine\'s forward ring', depot: 'The League depot · out past the Litter' }[j]); G.input = false;
  say(L('SEALER~', 'You have the helm. Captain Sealer would like that noted, for the inquiry.'), { window: 'The Litter runs right across the drop window. Old ships, old satellites, old mistakes, all going round.', salvage: 'Sealer\'s found a dead survey satellite on the scope. The Concession buys anything from the Waking.', dock: 'Meridian. Twenty kilometres of home I\'m not allowed into. The Spine docks will take a convict tug, if she pays.', depot: 'The Outworks. Mines and depots past the hull, people with no vote and long memories.' }[j]);
  hint(COARSE ? 'Stick: steer and burn · drag to look' : 'Drag to steer · W burn · Space brake · Shift boost · A/D turn', 8); };
  }
}
