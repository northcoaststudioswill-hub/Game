// ---------------------------------------------------------------- world animation
function updateWorld(dt) {
  for (const k in doors) { const d = doors[k]; d.y = damp(d.y, d.t, 14, dt); d.slab.position.y = DOOR_H / 2 + d.y; }
  if (galleyDoor) galleyDoor.slab.position.y = damp(galleyDoor.slab.position.y, 1.3 + galleyDoor.ty, 10, dt);
  if (!OX) { MH.world && MH.world(dt); return; }
  drum.rotation.y += dt * (Math.PI * 2 / 116); // once every 116 seconds
  harborBall.rotation.y += dt * .002;
  const spin = G.burn ? 6 : G.trickUsed ? .3 : enc.engine.started ? 2 : .5;
  rings.forEach((r, i) => { r.material.color.setHSL(.04 + (G.zeroG ? .5 : 0), 1, .45 + .15 * Math.sin(G.t * spin + i)); });
  if (alarmLight.intensity > 0) alarmLight.intensity = (G.burn ? 60 : 30) * (.6 + .4 * Math.sin(G.t * 6));
  if (enc.engine.started) { G.fuel = G.trickUsed ? damp(G.fuel, 0, G.burn ? 2.5 : .8, dt) : G.fuel; $('fuelbar').style.width = (G.fuel * 100).toFixed(1) + '%'; }
  // flyby: Meridian swings into the bridge window; one Listening dish is clipped
  if (G.flyby && G.flyby.on) {
    const f = G.flyby; f.t += dt; const k = clamp(f.t / (f.len || 40), 0, 1);
    meridian.position.set(lerp(-160, 260, k), lerp(25, -10, k), lerp(-380, -300, k)); meridian.rotation.y = lerp(.9, .2, k);
    if (f.hit && !f.broke) {
      f.broke = true; const dsh = dishes[2]; const wp = new THREE.Vector3(); dsh.getWorldPosition(wp);
      // bring the doomed dish right across the window, then break it
      const piece = dsh.children[1]; meridian.remove(dsh); scene.add(dsh); dsh.position.set(-14, 3, -100); dsh.rotation.set(0, 1, 0); dsh.scale.setScalar(.6);
      f.dish = dsh; f.dt = 0; SFX.rumble(1.6);
    }
    if (f.dish) {
      f.dt += dt; f.dish.position.x += dt * 22; f.dish.rotation.z += dt * .4;
      if (f.dt > .7 && !f.shattered) {
        f.shattered = true; shake(1.2); SFX.big(); SFX.clang();
        $('flash').style.background = '#ffffff'; $('flash').style.opacity = .5; setTimeout(() => { $('flash').style.opacity = 0; $('flash').style.background = '#ff2a1a'; }, 140);
        for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(rnd(.2, 1.2), .08, rnd(.2, 1.2)), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false })); m.position.copy(f.dish.position); scene.add(m); fx.push({ m, vx: rnd(4, 30), vy: rnd(-6, 10) + 9, vz: rnd(-8, 8), life: rnd(2, 4) }); }
        f.dish.visible = false;
      }
    }
  }
}

