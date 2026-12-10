/* CAMERA: a third-person orbit camera. It follows a focus and pulls in when level pieces are in the way.
   What it looks at comes from focus providers, so the camera never names a character, a mount or a pose:

     gb.camera.focus('hero', () => ({ x, y, z, dist?, follow?, behind? }), priority)

   The provider with the highest priority that returns something wins this frame. `behind` (a yaw) swings the
   camera round behind something flying when the player is not steering the camera. Player one's look input steers it. */
GB.module('camera', { needs: ['render', 'level', 'input'] }, (gb, me) => {
  const { camera, scene, sky } = gb.render;
  const S = me.settings({ dist: { value: 4.6, min: 2, max: 12, step: 0.1, unit: ' m', label: 'Camera distance' } });
  const cam = { yaw: Math.PI, pitch: 0.32, dist: S.dist, target: new T.Vector3(0, 1.2, 0), idle: 0, shake: 0, inside: false, minDist: 2, maxDist: 20 };
  const FOCUS = [];
  function focus(name, fn, priority) {
    const i = FOCUS.findIndex((f) => f.name === name); if (i >= 0) FOCUS.splice(i, 1);
    FOCUS.push({ name, fn, priority: priority || 0 }); FOCUS.sort((a, b) => b.priority - a.priority);
  }
  const ray = new T.Raycaster();
  const camDir = new T.Vector3(), camMeshes = { n: -1, list: [] };
  const fogWater = new T.Fog(0x235f78, 0.5, 22), waterColor = new T.Color(0x235f78);

  gb.phase('camera', (dt) => {
    const p = gb.input.one;
    let f = null;
    for (const F of FOCUS) { f = F.fn(); if (f) break; }
    f = f || { x: 0, y: 1.2, z: 0 };
    const steering = p.dYaw || p.dPitch || p.lookX || p.lookY;
    cam.idle = steering ? 0 : cam.idle + dt;
    if (f.behind !== undefined && cam.idle > 0.8) {
      const d = Math.atan2(Math.sin(f.behind + Math.PI - cam.yaw), Math.cos(f.behind + Math.PI - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-1.6 * dt));
      if (f.pitch !== undefined) cam.pitch = damp(cam.pitch, f.pitch, 1, dt);
    }
    cam.yaw += p.dYaw - p.lookX * gb.input.look.padLook * dt;
    cam.pitch = clamp(cam.pitch + p.dPitch + p.lookY * gb.input.look.padLook * 0.7 * dt, -0.45, 1.4);
    p.dYaw = p.dPitch = 0;
    cam.dist = clamp(cam.dist + p.zoom * 0.6, cam.minDist, cam.maxDist); p.zoom = 0;
    const follow = f.follow || 14;
    cam.target.set(damp(cam.target.x, f.x, follow, dt), damp(cam.target.y, f.y, f.followY || 10, dt), damp(cam.target.z, f.z, follow, dt));
    const cp = Math.cos(cam.pitch);
    camDir.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);
    // Pull in when level pieces are in the way (the floor is tested as a plane, not its thousands of triangles).
    let d = f.dist !== undefined ? f.dist : cam.inside ? Math.min(cam.dist, 4.2) : cam.dist;
    const L = gb.level;
    ray.set(cam.target, camDir); ray.far = d + 0.3;
    if (camMeshes.n !== L.levelMeshes.length) { camMeshes.list = L.levelMeshes.filter((m) => !m.userData.floor); camMeshes.n = L.levelMeshes.length; }
    if (camDir.y < -0.01 && !L.inWater(cam.target.x, cam.target.z) && !L.inPit(cam.target.x, cam.target.z)) d = Math.min(d, Math.max(0.5, (cam.target.y - L.heightAt(cam.target.x, cam.target.z)) / -camDir.y - 0.3));
    if (L.terrain.on) for (let k = 1; k <= 12; k++) {   // hills between the camera and its target: come in front of them
      const u = d * k / 12, px = cam.target.x + camDir.x * u, py = cam.target.y + camDir.y * u, pz = cam.target.z + camDir.z * u;
      if (py < L.heightAt(px, pz) + 0.35) { d = Math.max(0.5, d * (k - 1) / 12); break; }
    }
    const hit = ray.intersectObjects(camMeshes.list, false).find((q) => !q.object.userData.cut && q.object.visible);
    if (hit) d = Math.min(d, Math.max(0.5, hit.distance - 0.3));
    camera.position.copy(cam.target).addScaledVector(camDir, d);
    camera.lookAt(cam.target);
    if (cam.shake > 0.005) {
      camera.position.x += (Math.random() - 0.5) * cam.shake; camera.position.y += (Math.random() - 0.5) * cam.shake;
      cam.shake *= Math.exp(-6 * dt);
    }
    gb.render.sunAt(f.x, f.y, f.z);
    const under = camera.position.y < L.WATER_Y && L.inWater(camera.position.x, camera.position.z);
    scene.fog = under ? fogWater : sky.fog;
    scene.background = under ? waterColor : sky.air;
  });
  // The direction the camera faces on the ground, for moving relative to it.
  const forward = () => ({ x: -Math.sin(cam.yaw), z: -Math.cos(cam.yaw) });
  return { cam, focus, forward, shake: (k) => { cam.shake = Math.max(cam.shake, k); },
    kit: { camera: cam, cameraFocus: (name, fn, priority) => focus(name, fn, priority) } };
});
