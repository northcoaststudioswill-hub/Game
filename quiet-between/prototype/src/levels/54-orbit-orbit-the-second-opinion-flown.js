// ================================================================ ORBIT (#orbit): the Second Opinion, flown
// From the cockpit helm: line up the drop window through the Litter, cut a dead satellite free on an EVA and tow it to
// the Concession buoy, or fly to Meridian and dock at the Spine to sell in person. Drag to steer, W to burn, Space to brake.
const ORB = { mode: 'fly', vel: new THREE.Vector3(), hull: 100 };
if (OR) {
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
  camPitch = .2; camYaw = Math.PI;
}
function orbFwd() { const cp = camPitch - .2; return new THREE.Vector3(-Math.sin(camYaw) * Math.cos(cp), -Math.sin(cp), -Math.cos(camYaw) * Math.cos(cp)); }
function orbTick(dt) {
  if (!OR || G.phase !== 'play') return; const S = ORB.ship, p = S.position, fwd = orbFwd();
  if (ORB.dock && !ORB.dockFixed) { meridian.updateMatrixWorld(true); ORB.dock.position.copy(meridian.localToWorld(new THREE.Vector3(58, 0, 0))); ORB.dock.lookAt(meridian.localToWorld(new THREE.Vector3(80, 0, 0))); }
  for (const d of ORB.debris) { d.m.position.addScaledVector(d.v, dt); if (d.m.position.x > 280) d.m.position.x = -280; d.m.rotation.x += d.spin.x * dt; d.m.rotation.y += d.spin.y * dt; }
  if (ORB.mode === 'fly' || ORB.mode === 'tow') {
    const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0) - stick.x * .8; camYaw += turn * dt * 1.1;
    const thrust = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? .6 : 0) + Math.max(0, stick.y), boost = G.sprintHeld || ORB.boost ? 2 : 1;
    ORB.vel.addScaledVector(fwd, thrust * 14 * boost * dt); if (keys.Space || ORB.brake || stick.y < -.4) ORB.vel.multiplyScalar(Math.exp(-2.5 * dt)); ORB.vel.multiplyScalar(Math.exp(-.25 * dt));
    const max = 45 * boost; if (ORB.vel.length() > max) ORB.vel.setLength(max); p.addScaledVector(ORB.vel, dt);
    S.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), fwd.clone().negate(), new THREE.Vector3(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -turn * .35)), 1 - Math.exp(-6 * dt));
    for (const g of ORB.eng) { const k = .6 + Math.max(0, thrust) * 1.6 * boost; g.scale.setScalar(k + Math.random() * .3); }
    // the Litter: hit something and the hull knows about it
    for (const d of ORB.debris) { const dd = d.m.position.distanceTo(p); if (dd < d.r + 2.4) { const hit = Math.min(30, 4 + ORB.vel.length() * .5); ORB.hull -= hit; player.hp = Math.max(0, ORB.hull); shake(.5); SFX.clang(); spark(p.x, p.y, p.z, 0xffd090, 18, 6);
      ORB.vel.multiplyScalar(-.3); d.m.position.addScaledVector(d.m.position.clone().sub(p).normalize(), 6); if (!G.litterQuip) { G.litterQuip = true; say(L('SEALER~', 'That was my hull. Captain Sealer felt that in his teeth.')); }
      if (ORB.hull <= 0 && !ORB.over) { ORB.over = true; say('The hull alarm goes from worried to certain.', L('SEALER~', 'Abort! Bring her home, convict, before she comes home in pieces!')); after(() => { location.hash = 'tug'; }, 4000); } } }
    // camera: behind and above, looking along the nose
    const cam = p.clone().addScaledVector(fwd, -16).add(new THREE.Vector3(0, 4.5, 0)), look = p.clone().addScaledVector(fwd, 30); G.ride = { p: cam.toArray(), l: look.toArray() };
    const spd = Math.round(ORB.vel.length()); $('obj').dataset.wx = `${spd} m/s · hull ${Math.max(0, Math.round(ORB.hull))}%`;
  }
  // jobs
  if (ORB.job === 'window' && ORB.rings.length) { const r = ORB.rings[0]; r.rotation.z += dt; if (r.position.distanceTo(p) < 11) { scene.remove(r); ORB.rings.shift(); SFX.count(); objective(ORB.rings.length ? `Drop window · ${3 - ORB.rings.length} of 3 markers` : 'Window lined up');
      if (!ORB.rings.length) { SAVE.windowBonus = 1; saveGame(); say(L('SEALER~', 'Window\'s lined up. The next contract drops straight down the slot. That\'s ten percent on the pay, convict.'), 'I count the markers. Three. I count the Litter that missed us. Considerably more.');
        after(() => endMission('Drop window lined up.', `Hull ${Math.round(ORB.hull)}% · Next contract pays +10% · Fly the tug again from the cockpit helm`), 4500); } } }
  if (ORB.job === 'salvage') orbSalvage(dt, fwd);
  if ((ORB.job === 'dock' || ORB.job === 'depot') && ORB.dock) { const d = ORB.dock.position.distanceTo(p), spd = ORB.vel.length();
    if (d < 60 && !ORB.dockHint) { ORB.dockHint = true; say(ORB.job === 'depot' ? L('LEAGUE~', 'Convict tug. Under five metres a second through the ring, or we cut you loose.') : L('SPINE CONTROL~', 'Second Opinion, you are convict-flagged. Approach the forward ring under five metres a second, or we will help you stop.')); hint('Under 5 m/s through the docking ring · Space brakes', 6); }
    if (d < 9) { if (spd < 5) { if (!ORB.docked) { ORB.docked = true; G.ride = null; if (ORB.job === 'depot') travel('depot', 'dock', 'Magnetic clamps on bare rock. The League doesn\'t do docking rings for convicts.'); else travel('spine', 'dock', 'Clamps. A shudder through the whole tug. We\'re docked at the Spine, the Cordon\'s own docks, under a convict flag.'); } }
      else if (!ORB.waveOff) { ORB.waveOff = true; ORB.vel.multiplyScalar(-.4); shake(.4); say(L('SPINE CONTROL~', 'Too fast. Go round.')); after(() => { ORB.waveOff = false; }, 3000); } } }
}
function orbSalvage(dt, fwd) {
  if (!G.useHeld) ORB.useLatch = false;
  const S = ORB.ship, sat = ORB.sat, p = S.position; sat.rotation.y += dt * (ORB.freed ? .05 : .12);
  if (ORB.mode === 'fly' && !ORB.freed && sat.position.distanceTo(p) < 22) { if (!ORB.evaHint) { ORB.evaHint = true; hint(`${KEY.use}: go out on EVA`, 6); say('A survey satellite from the Waking, still pointed at a coast that drowned. Three clamps hold it to its own wreck.'); }
    if (G.useHeld && !ORB.useLatch) { ORB.useLatch = true; ORB.mode = 'eva'; ORB.vel.set(0, 0, 0); ORB.ev = p.clone().add(new THREE.Vector3(0, 2, 0)); player.h.root.visible = true; objective('EVA · cut the three clamps'); say('Out the hatch. Nothing under my boots but a planet.'); } }
  if (ORB.mode === 'eva') { const e = ORB.ev, move = new THREE.Vector3(); const ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stick.x, iy = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + stick.y;
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); move.addScaledVector(fwd, iy).addScaledVector(right, ix); ORB.vel.addScaledVector(move, dt * 3); ORB.vel.multiplyScalar(Math.exp(-.6 * dt)); e.addScaledVector(ORB.vel, dt);
    player.h.root.position.copy(e); player.h.root.rotation.y = camYaw + Math.PI; player.h.pose(floatPose(G.t, 0), 4, dt);
    G.ride = { p: e.clone().addScaledVector(fwd, -5).add(new THREE.Vector3(0, 1.4, 0)).toArray(), l: e.clone().addScaledVector(fwd, 6).toArray() };
    let near = null; for (const c of ORB.cuts) if (c.done < 1) { const w = c.m.getWorldPosition(new THREE.Vector3()); if (w.distanceTo(e) < 2.6) near = c; }
    if (near && G.useHeld && !ORB.useLatch) { near.done += dt / 2.4; const w = near.m.getWorldPosition(new THREE.Vector3()); spark(w.x, w.y, w.z, 0x9fe8ff, 3, 3); if (Math.random() < dt * 8) SFX.zap(); if (near.done >= 1) { near.m.visible = false; SFX.clang(); const left = ORB.cuts.filter(c => c.done < 1).length; objective(left ? `EVA · ${3 - left} of 3 clamps cut` : 'Back to the tug');
        if (!left) { ORB.freed = true; say('The last clamp lets go. Three hundred years of holding on, and it just... stops.', L('NOOR~', 'Get back inside. Now, please.')); } } }
    else if (near) hint(`Hold ${KEY.use} to cut the clamp`, .3);
    if (ORB.freed && e.distanceTo(p) < 4) { ORB.mode = 'tow'; player.h.root.visible = false; objective('Tow it to the Concession buoy'); say('Tethered. She tows like a fridge on a string.'); } }
  if (ORB.mode === 'tow') { const want = p.clone().addScaledVector(fwd, -14); sat.position.lerp(want, 1 - Math.exp(-1.5 * dt)); ORB.buoy.rotation.z += dt;
    if (sat.position.distanceTo(ORB.buoy.position) < 12 && !ORB.paid) { ORB.paid = true; const h = Math.round(220 * MKT.m.core); SAVE.hours += h; saveGame(); SFX.count();
      say(L('BUOY~', 'Concession buoy. Salvage logged.'), `${h} hours. In orbit nobody shoots at you. The universe just tries, generally.`); after(() => endMission('Satellite towed in.', `${h} hours · Hull ${Math.round(ORB.hull)}% · Your hours: ${SAVE.hours} h`), 4000); } }
}
// on a phone: strike is BOOST, dodge is BRAKE, shove isn't needed up here
if (OR && COARSE) for (const [id, label, k] of [['bA', 'BOOST', 'boost'], ['bD', 'BRAKE', 'brake']]) { const el = $(id); if (!el) continue; const sp = el.querySelector('span'); if (sp) sp.textContent = label;
  el.addEventListener('pointerdown', () => { ORB[k] = true; }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => { ORB[k] = false; }); }
if (OR && COARSE && $('bS')) $('bS').style.display = 'none';
if (OR) MH.intro = () => { const j = ORB.job; objective({ window: 'Drop window · fly the three markers', salvage: 'A dead satellite · fly to it', dock: 'Meridian · dock at the Spine\'s forward ring', depot: 'The League depot · out past the Litter' }[j]); G.input = false;
  say(L('SEALER~', 'You have the helm. Captain Sealer would like that noted, for the inquiry.'), { window: 'The Litter runs right across the drop window. Old ships, old satellites, old mistakes, all going round.', salvage: 'Sealer\'s found a dead survey satellite on the scope. The Concession buys anything from the Waking.', dock: 'Meridian. Twenty kilometres of home I\'m not allowed into. The Spine docks will take a convict tug, if she pays.', depot: 'The Outworks. Mines and depots past the hull, people with no vote and long memories.' }[j]);
  hint(COARSE ? 'Stick: steer and burn · drag to look' : 'Drag to steer · W burn · Space brake · Shift boost · A/D turn', 8); };

// ---- docked at the Spine, a convict: the broker, and a trooper who remembers
if (SP && DOCKED) {
  XS.ride = XS.rideDur - .01; player.x = 0; player.z = -44; player.fy = 7; player.yaw = Math.PI;
  const bro = humanoid({ suit: 0x5a4a32, trim: 0x221a12, visor: 0xffd38a, name: 'BROKER' }); bro.root.position.set(2.2, 7, -47); XS.broker = bro;
  const tr = humanoid({ suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, kind: 'cordon', scale: .95, name: 'TROOPER' }); tr.root.position.set(-2.4, 6.6, -49); XS.trooper = tr;
  USES.push({ id: 'broker', x: 2.2, z: -47, r: 2.6, label: () => `${KEY.use}: sell to the broker`, can: () => !XS.sold, use: () => { XS.sold = true; const hot = MKT.hot, h = Math.round((90 + 30 * (SAVE.runs || 0) * MKT.m[hot]) * (1 + .1 * stand('shift'))); standAdd('council', -1, 'sold off the books');
    say(L('BROKER', `Convict tug, Lindqvist chain. I can do ${MKT.label[hot]}, in person, no Concession cut. ${h} hours, and you never saw me.`), L('TENDER', 'Never seen a broker in my life.'));
    after(() => { SAVE.hours += h; saveGame(); SFX.count(); hint(`+${h} h · your hours: ${SAVE.hours} h`, 4); }, 2500); } });
  USES.push({ id: 'trooper', x: -2.4, z: -49, r: 2.6, label: () => `${KEY.use}: the trooper`, can: () => !XS.saluted, use: () => { XS.saluted = true;
    say(L('TROOPER', 'Commander—'), 'He starts the salute before he remembers. His hand stops halfway. He doesn\'t know what to do with it.', L('TROOPER', '...Prisoner. Stay inside the yellow line.'), 'I stay inside the yellow line. I used to paint them.'); } });
  USES.push({ id: 'undock', x: 0, z: -41, r: 2.4, label: () => `${KEY.use}: back aboard the tug`, can: () => true, use: () => travel('tug', 'dock', 'Clamps off. The Spine lets go of us like it\'s glad to.') });
  MH.intro = () => { objective('The Spine docks · sell to the broker · back aboard'); say('The Cordon\'s own docks. I came in here a hundred times with a Commander\'s flag. Today the flag says CONVICT, in yellow, for the cameras.'); };
  const base = MH.update; MH.update = dt => { base(dt); for (const [h, ph] of [[XS.broker, 0], [XS.trooper, 2]]) { h.pose(floatPose(G.t, ph), 4, dt); h.root.position.y += Math.sin(G.t * .6 + ph) * dt * .2; } };
}
