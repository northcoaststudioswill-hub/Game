// ================================================================ ORBIT (#orbit): the Second Opinion, flown
// From the cockpit helm: line up the drop window through the Litter, cut a dead satellite free on an EVA and tow it to
// the Concession buoy, or fly to Meridian and dock at the Spine to sell in person. Drag to steer, W to burn, Space to brake.
const ORB = { mode: 'fly', vel: new THREE.Vector3(), hull: 100 };
// orbit: lifted to game/levels/orbit.js (loaded on demand)
function orbFwd() { const cp = camPitch - .2; return new THREE.Vector3(-Math.sin(camYaw) * Math.cos(cp), -Math.sin(cp), -Math.cos(camYaw) * Math.cos(cp)); }
function orbTick(dt) {
  if (!OR || G.phase !== 'play') return; const S = ORB.ship, p = S.position, fwd = orbFwd();
  if (ORB.dock && !ORB.dockFixed) { meridian.updateMatrixWorld(true); ORB.dock.position.copy(meridian.localToWorld(new THREE.Vector3(58, 0, 0))); ORB.dock.lookAt(meridian.localToWorld(new THREE.Vector3(80, 0, 0))); }
  for (const d of ORB.debris) { d.m.position.addScaledVector(d.v, dt); if (d.m.position.x > 280) d.m.position.x = -280; d.m.rotation.x += d.spin.x * dt; d.m.rotation.y += d.spin.y * dt; }
  if (ORB.mode === 'fly' || ORB.mode === 'tow') {
    const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0) - stick.x * .8; camYaw += turn * dt * 1.1;
    const thrust = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? .6 : 0) + Math.max(0, stick.y), boost = (G.sprintHeld || ORB.boost) && !(ORB.race && !ORB.race.tank) ? ORB.race ? 1.62 : 2 : 1;
    ORB.vel.addScaledVector(fwd, thrust * (ORB.race ? 24 : 14) * boost * dt); if (keys.Space || ORB.brake || stick.y < -.4) ORB.vel.multiplyScalar(Math.exp(-2.5 * dt)); ORB.vel.multiplyScalar(Math.exp(-.25 * dt));
    const max = (ORB.race ? 57 : 45) * boost; if (ORB.vel.length() > max) ORB.vel.setLength(max); p.addScaledVector(ORB.vel, dt);
    S.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), fwd.clone().negate(), new THREE.Vector3(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -turn * .35)), 1 - Math.exp(-6 * dt));
    for (const g of ORB.eng) { const k = .6 + Math.max(0, thrust) * 1.6 * boost; g.scale.setScalar(k + Math.random() * .3); }
    // the Litter: hit something and the hull knows about it
    for (const d of ORB.debris) { const dd = d.m.position.distanceTo(p); if (dd < d.r + 2.4) { const hit = Math.min(30, 4 + ORB.vel.length() * .5); ORB.hull -= hit; player.hp = Math.max(0, ORB.hull); shake(.5); SFX.clang(); spark(p.x, p.y, p.z, 0xffd090, 18, 6);
      ORB.vel.multiplyScalar(-.3); d.m.position.addScaledVector(d.m.position.clone().sub(p).normalize(), 6); if (!G.litterQuip) { G.litterQuip = true; say(L('SEALER~', 'That was my hull. Captain Sealer felt that in his teeth.')); }
      if (ORB.race) { ORB.hull = Math.max(ORB.hull, 12); ORB.race.bump(); } if (ORB.hull <= 0 && !ORB.over) { ORB.over = true; say('The hull alarm goes from worried to certain.', L('SEALER~', 'Abort! Bring her home, convict, before she comes home in pieces!')); after(() => { location.hash = 'tug'; }, 4000); } } }
    // camera: behind and above, looking along the nose
    const cam = p.clone().addScaledVector(fwd, -16).add(new THREE.Vector3(0, 4.5, 0)), look = p.clone().addScaledVector(fwd, 30); G.ride = { p: cam.toArray(), l: look.toArray() };
    const spd = Math.round(ORB.vel.length()); $('obj').dataset.wx = `${spd} m/s · hull ${Math.max(0, Math.round(ORB.hull))}%`;
  }
  // jobs
  if (ORB.job === 'window' && ORB.rings.length) { const r = ORB.rings[0]; r.rotation.z += dt; if (r.position.distanceTo(p) < 11) { scene.remove(r); ORB.rings.shift(); SFX.count(); objective(ORB.rings.length ? `Drop window · ${3 - ORB.rings.length} of 3 markers` : 'Window lined up');
      if (!ORB.rings.length) { SAVE.windowBonus = 1; saveGame(); say(L('SEALER~', 'Window\'s lined up. The next contract drops straight down the slot. That\'s ten percent on the pay, convict.'), 'Three markers, clean. The Litter that missed us, I don\'t look at. There was a lot of it.');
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
// orbit: lifted to game/levels/orbit.js (loaded on demand)

// ---- docked at the Spine, a convict: the broker, and a trooper who remembers
// spine: lifted to game/levels/spine.js (loaded on demand)
