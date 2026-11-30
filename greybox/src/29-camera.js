  /* ---------------------------------------------------------------- CAMERA */
  const ray = new T.Raycaster();
  const camDir = new T.Vector3(), camMeshes = { n: -1, list: [] };
  const fogAir = scene.fog, fogWater = new T.Fog(0x235f78, 0.5, 22);
  const skyColor = scene.background.clone(), waterColor = new T.Color(0x235f78);
  function updateCamera(dt) {
    cam.idle = (input.dYaw || input.dPitch || input.lookX || input.lookY) ? 0 : cam.idle + dt;
    // In flight or swimming, swing round behind the mount when you are not steering the camera yourself.
    const flyer = ctrl === 'eagle' ? eagle : riding ? M : (ctrl === 'human' && P.form !== 'human' && P.formCr.cfg.flier) ? P.formCr : null;   // swing behind whatever you are flying as
    if (flyer && !PM.on && flyer.state !== 'land' && Math.hypot(flyer.vel.x, flyer.vel.z) > 4 && cam.idle > 0.8) {
      const d = Math.atan2(Math.sin(flyer.yaw + Math.PI - cam.yaw), Math.cos(flyer.yaw + Math.PI - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-1.6 * dt));
      cam.pitch = damp(cam.pitch, 0.22 - flyer.pitch * 0.5, 1, dt);
    }
    cam.yaw += input.dYaw - input.lookX * TUNE.padLook * dt;
    cam.pitch = clamp(cam.pitch + input.dPitch + input.lookY * TUNE.padLook * 0.7 * dt, -0.45, 1.4);
    input.dYaw = input.dPitch = 0;
    cam.dist = clamp(cam.dist + input.zoom * (PM.on ? 0.25 : 0.6), PM.on ? 0.8 : 2, 20); input.zoom = 0;

    let tx = P.pos.x, tz = P.pos.z, ty = riding ? M.visY + 3.0 : P.visY + lerp(1.3, 0.95, anim.crouch);
    if (ctrl !== 'human') { const f = ctrlFocus(); tx = f.x; ty = f.y; tz = f.z; }
    else if (P.form !== 'human') { const f = heroFocus(); tx = f.x; ty = f.y; tz = f.z; }
    if (PM.on) { const f = poseFocus(); tx = f.x; ty = f.y; tz = f.z; }
    const two = twoCamera(tx, ty, tz);
    if (two) { tx = two.x; ty = two.y; tz = two.z; }   // both players in view (TWO PLAYERS)
    const aimK = ctrl === 'human' && P.form === 'human' && !PM.on ? Math.max(MOD.items ? ITEMS.aim : 0, MOD.stretch ? STRETCH.aim : 0) : 0;
    if (aimK > 0.01) { tx += Math.cos(cam.yaw) * 0.55 * aimK; tz -= Math.sin(cam.yaw) * 0.55 * aimK; ty += 0.2 * aimK; }   // over her right shoulder   // orbit the selected joint
    const follow = riding || PM.on ? 20 : 14;
    cam.target.set(damp(cam.target.x, tx, follow, dt), damp(cam.target.y, ty, PM.on ? 20 : 10, dt), damp(cam.target.z, tz, follow, dt));
    const cp = Math.cos(cam.pitch);
    camDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);

    // Pull the camera in when level geometry is in the way.
    let d = INSIDE ? Math.min(cam.dist, 4.2) : two ? two.dist : cam.dist;   // indoors the camera comes in close
    if (aimK > 0.01) d = lerp(d, Math.min(d, 2.6), aimK);
    ray.set(cam.target, camDir); ray.far = cam.dist + 0.3;
    if (camMeshes.n !== levelMeshes.length) { camMeshes.list = levelMeshes.filter((m) => !m.userData.floor); camMeshes.n = levelMeshes.length; }
    if (camDir.y < -0.01 && !inLake(cam.target.x, cam.target.z) && !inPit(cam.target.x, cam.target.z)) d = Math.min(d, Math.max(0.5, cam.target.y / -camDir.y - 0.3));   // the floor, without testing its thousands of triangles
    const hit = ray.intersectObjects(camMeshes.list, false).find((q) => !q.object.userData.cut && q.object.visible);   // cut-away walls don't block it
    if (hit) d = Math.min(d, Math.max(0.5, hit.distance - 0.3));
    camera.position.copy(cam.target).addScaledVector(camDir, d);
    camera.lookAt(cam.target);
    if (cam.shake > 0.005) {   // after a knock
      camera.position.x += (Math.random() - 0.5) * cam.shake; camera.position.y += (Math.random() - 0.5) * cam.shake;
      cam.shake *= Math.exp(-6 * dt);
    }

    sun.position.set(tx + 9, ty + 15, tz - 7);
    sun.target.position.set(tx, ty - 1, tz);

    const under = camera.position.y < WATER_Y && inLake(camera.position.x, camera.position.z);
    scene.fog = under ? fogWater : fogAir;
    scene.background = under ? waterColor : skyColor;
  }

