// ---------------------------------------------------------------- world animation
// the fly-past: where she is in the window, from a light in the distance to a wall going by, and how she's turned
const FLY = [[-300, 70, -1080, .75], [-190, 52, -640, .7], [-62, 22, -330, .55], [46, 6, -182, .42], [128, -4, -178, .3]];
function updateWorld(dt) {
  for (const k in doors) { const d = doors[k]; d.y = damp(d.y, d.t, 14, dt); d.slab.position.y = DOOR_H / 2 + d.y; }
  if (galleyDoor) galleyDoor.slab.position.y = damp(galleyDoor.slab.position.y, 1.3 + galleyDoor.ty, 10, dt);
  if (!OX) { MH.world && MH.world(dt); return; }
  harborBall.rotation.y += dt * .002;
  const spin = G.burn ? 6 : G.trickUsed ? .3 : enc.engine.started ? 2 : .5;
  rings.forEach((r, i) => { r.material.color.setHSL(.06 + (G.zeroG ? .47 : 0), .9, .5 + .16 * Math.sin(G.t * spin + i)); });
  { const u = core.material.uniforms; u.t.value += dt * (G.burn ? 3.2 : G.zeroG ? .35 : 1); u.hot.value = damp(u.hot.value, G.burn ? 1 : 0, 3, dt); u.cold.value = damp(u.cold.value, G.zeroG ? 1 : 0, 2, dt); }
  if (alarmLight.intensity > 0) alarmLight.intensity = (G.burn ? 60 : 30) * (.6 + .4 * Math.sin(G.t * 6));
  if (enc.engine.started) { G.fuel = G.trickUsed ? damp(G.fuel, 0, G.burn ? 2.5 : .8, dt) : G.fuel; $('fuelbar').style.width = (G.fuel * 100).toFixed(1) + '%'; }
  // flyby: Meridian swings into the bridge window; one Listening dish is clipped
  if (G.flyby && G.flyby.on) {
    const f = G.flyby; f.t += dt; if (f.k === undefined) f.k = 0;
    // she comes up as fast as the talk does, holds there filling the glass, and goes by once the dish has gone
    f.k += ((f.hit ? 4 : 3 * smooth(0, (f.len || 40) * .62, f.t)) - f.k) * (1 - Math.exp(-(f.hit ? .055 + 1.6 * clamp(3 - f.k, 0, 1) : 1.2) * dt)); const i = Math.min(3, f.k | 0), u = f.k - i, P = q => FLY[clamp(q, 0, 4)], cr = c => { const a = P(i - 1)[c], b = P(i)[c], d = P(i + 1)[c], e = P(i + 2)[c]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); };
    meridian.position.set(cr(0), cr(1), cr(2)); meridian.rotation.y = cr(3);
    if (f.hit && !f.broke) {
      f.broke = true; const dsh = dishes[2]; const wp = new THREE.Vector3(); dsh.getWorldPosition(wp);
      // bring the doomed dish right across the window, then break it
      scene.add(dsh); dsh.position.set(-17, 6.5, -150); dsh.rotation.set(.3, -.9, .35); dsh.scale.setScalar(1.5);
      f.dish = dsh; f.dt = 0; SFX.rumble(1.6);
    }
    if (f.dish) {
      f.dt += dt; f.dish.position.x += dt * 21; f.dish.position.y -= dt * 5; f.dish.position.z += dt * 98; f.dish.rotation.z += dt * .5; // straight at the glass
      if (f.dt > .7 && !f.shattered) {
        f.shattered = true; shake(1.2); SFX.big(); SFX.clang();
        $('flash').style.background = '#ffffff'; $('flash').style.opacity = .5; setTimeout(() => { $('flash').style.opacity = 0; $('flash').style.background = '#ff2a1a'; }, 140);
        const bits = [new THREE.BoxGeometry(1, .07, .7), new THREE.SphereGeometry(1.6, 7, 3, 0, 1.1, .1, .6), new THREE.CylinderGeometry(.07, .07, 2.6, 6), new THREE.TetrahedronGeometry(.4)], cols = [0xe4e8ea, 0x9aa2a8, 0x5c646c, 0xb87a30].map(c => new THREE.MeshBasicMaterial({ color: c, fog: false, side: THREE.DoubleSide }));
        for (let i = 0; i < 64; i++) { const m = new THREE.Mesh(bits[i % 4], cols[(i * 7 + (i >> 2)) % 4]); m.position.copy(f.dish.position); m.position.x += rnd(-1.5, 1.5); m.position.y += rnd(-1, 1); m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); m.scale.setScalar(rnd(.25, 1)); scene.add(m); fx.push({ m, vx: rnd(-6, 20), vy: rnd(-7, 9) + 9, vz: rnd(-24, 2), life: rnd(2, 4) }); }
        f.dish.visible = false;
      }
    }
  }
}

