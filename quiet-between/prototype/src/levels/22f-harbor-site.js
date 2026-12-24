// ================================================================ A HARBOR SITE, SET UP: what every drop has in common, asked for once
// harborSite({ light, sky, front, tint }) turns the old plain site off and gives back the cold open's kit (K) with a few more things on it:
//   solid(kind, w, h, d, x, z, yaw)  a thing to stand behind: the look and the blocker together
//   dress(kind, w, h, d, x, z, yaw)  the look alone, for a blocker that's already there; it still throws a shadow
//   pad()                            lamps on spikes round the ring, two drums
//   cord([[x, z], ...])              posts and a line to follow when you can't see
//   cloth(mat, amp)                  makes a material move in the wind, by its uv (nothing at v = 0)
//   finish({ trail, rust, X0, Z0, W, D, sound })   bakes it, paints the ground, starts the weather
// light: { dir, c, k, hemi, soil } · sky: { top, hor, sun, sunC, fog, near, far } · front: makeHarborKit().front's look, plus yaw and z
function harborSite(o) {
  const K = makeHarborKit(), S = HBS, C = c => new THREE.Color(c), PI = Math.PI, covers = [], T = { value: 0 }, L = o.light, Y = o.sky, d = new THREE.Vector3(...L.dir).normalize(), FALL = [-d.x / d.y, -d.z / d.y];
  const g = o.grade || {}; POST.sat = g.sat ?? 1; POST.vig = g.vig ?? .46; POST.grain = .035; if (g.tint) POST.grade.setRGB(...g.tint);
  ATMO.fog0.set(Y.fog); scene.fog.color.set(Y.fog); scene.fog.near = Y.near ?? 26; scene.fog.far = Y.far ?? 210; ATMO.ground.top.set(Y.top); ATMO.ground.hor.set(Y.hor); ATMO.ground.sun.set(Y.sunC); { const U = ATMO.sky.material.uniforms; U.sun.value.set(...Y.sun).normalize(); U.sunC.value.set(Y.sunC); }
  KEY_OFF.copy(d).multiplyScalar(27); keyLight.color.set(L.c); keyLight.intensity = L.k; keyLight.shadow.radius = 3; hemi.color.set(L.hemi); hemi.groundColor.set(L.soil);
  if (o.tint) { M.ground.color.setRGB(...o.tint); if (TERRA.mesh) TERRA.mesh.material.color.setRGB(...o.tint.map(v => v * .94)); } for (const m of ATMO.mist || []) { m.m.material.color.set(Y.mist ?? Y.hor); m.o *= o.mist ?? .6; }
  for (const p of S.peaks || []) p.visible = false; S.stormMat.visible = false; for (const b of S.wallBolts || []) b.s.visible = false; S.padRing.material.color.set(0xffa040); S.padRing.material.opacity = .3;
  const F = o.front, front = F && K.front(F), turn = new THREE.Group(); if (front) { scene.add(turn); turn.add(front.wall); turn.rotation.y = F.yaw || 0; turn.scale.y = F.tall || 1; }
  K.site = { covers, FALL, T };
  K.dress = (kind, w, h, dp, x, z, yaw = 0) => { const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), W = c * w + s * dp, D = s * w + c * dp; covers.push([x - W / 2, x + W / 2, z - D / 2, z + D / 2, h]); K.prop(kind, w, h, dp, x, z, yaw); };
  K.solid = (kind, w, h, dp, x, z, yaw = 0) => { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - dp / 2, z1: z + dp / 2 }; if (h < 1.36) b.y1 = h; blockers.push(b); covers.push([b.x0, b.x1, b.z0, b.z1, h]); K.prop(kind, w, h, dp, x, z, yaw); };
  K.halo = (x, y, z, c = 0xffa040, s = .9, k = 1.6) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: C(c).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); q.position.set(x, y, z); q.scale.setScalar(s); scene.add(q); return q; };
  const lamps = []; K.pad = (at = [[-11.4, .2], [-11.4, 5.6], [-5.7, 5.9], [4.8, 3.2], [4.9, -4.6]], drums = [[5.3, 1.2, 0], [5.6, .4, 0], [5.1, -.6, PI / 2]]) => {
    for (const [x, z] of at) { K.put('dark', K.at(new THREE.CylinderGeometry(.03, .05, .7, 6), x, .35, z)); K.put('orange', K.bar(.16, .12, .16, x, .74, z)); lamps.push(K.halo(x, .82, z)); }
    for (const [x, z, t] of drums) { K.put(t ? 'rust' : 'orange', K.at(new THREE.CylinderGeometry(.3, .3, .85, 14), x, t ? .3 : .43, z, t, 0, t ? .4 : 0)); for (const q of [-.2, .2]) K.put('dark', K.at(new THREE.TorusGeometry(.305, .02, 4, 16), x, t ? .3 : .43 + q, z + (t ? q : 0), t ? 0 : PI / 2)); } };
  K.cord = L_ => L_.forEach(([x, z], i) => { K.put('dark', K.at(new THREE.CylinderGeometry(.03, .045, 1.25, 6), x, .6, z, K.R(-.08, .08), 0, K.R(-.08, .08))); K.put('orange', K.bar(.09, .16, .09, x, 1.2, z)); if (i % 2) K.flag(x, 1.22, z, .6, .11, i === 3 ? 0xd9c08a : 0xd8621c); if (i) { const [a, b] = L_[i - 1], y = u => Math.max(.06, 1.12 - 1.5 * (4 * u * (1 - u)) ** .8) /* long since gone slack: it lies on the grit between the posts, so she steps over it */; for (let q = 0; q < 14; q++) K.put('orange', K.strut(lerp(a, x, q / 14), y(q / 14), lerp(b, z, q / 14), lerp(a, x, (q + 1) / 14), y((q + 1) / 14), lerp(b, z, (q + 1) / 14), .02)); } });
  K.cloth = (m, amp = .16, f = 1) => { m.side = THREE.DoubleSide; m.onBeforeCompile = sh => { sh.uniforms.uT = T; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; { float w = uv.y * (.35 + .65 * uv.y), a = position.x * ${(1.1 * f).toFixed(2)} + position.z * ${(.8 * f).toFixed(2)} + position.y * ${(1.3 * f).toFixed(2)};
      transformed += normal * w * ${amp.toFixed(3)} * (sin(a * .7 - uT * 2.6) + .5 * sin(a * 1.9 - uT * 4.7 + 1.) + .22 * sin(a * 4.3 - uT * 9.)); }`); }; m.customProgramCacheKey = () => 'cloth' + amp + '|' + f; return m; };
  K.ticks = [];
  K.finish = q => { harborLife(K, q); K.flush(); K.settle(); K.flagsBuild(); const acid = POOLS.length ? K.pools(POOLS) : null; if (q.paint !== false) K.ground(covers.concat(q.rects || []), POOLS, q.trail, covers.concat(q.casts || []), FALL, { NZ: 3, pad: [-8.5, 3], ...q });
    // rain hitting the ground, wherever she's looking
    const N = COARSE ? 60 : 110, sp = new THREE.InstancedMesh(new THREE.RingGeometry(.7, 1, 12).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: Y.hor, transparent: true, opacity: .26, depthWrite: false }), N), P = Array.from({ length: N }, () => [0, 0, Math.random()]), m4 = new THREE.Matrix4(); sp.frustumCulled = false; sp.renderOrder = 1; scene.add(sp); for (const s of TERRA.spl || []) s.m.material.visible = false;
    for (const it of S.items) caster(it.g); if (q.sound) harborSound(q.sound);
    setTimeout(() => TICKS.push(dt => { const p = player, gust = (q.wind ?? .22) + .16 * Math.sin(G.t * .5) * Math.sin(G.t * 1.3), inside = p.z < S.insideZ; T.value += dt * (.7 + gust); K.gust = gust; K.flags(dt, gust); K.snakes(dt, q.snakes ?? .06, inside ? 0 : .4); if (acid) acid.tick(dt); if (front) front.tick(dt, { z: F.z ?? -430, x: 0, D: F.D ?? .35, flash: S.flash, fy: F.fy ?? -6, near: F.near ?? 999 });
      const L_ = []; if (p.h.root.visible && !(p.h.rd && p.h.rd.on) && !inside) L_.push([p.x, Math.max(0, p.h.root.position.y), p.z, 1.75]); for (const e of enemies) if (e.alive && e.z > S.insideZ) L_.push([e.x, e.y, e.z, 1.75 * (e.T.scale || 1)]); K.shades(L_, FALL, q.shade ?? .7); lamps.forEach((l, i) => l.material.opacity = (G.t * .9 + i * .2) % 1 < .3 ? .95 : .25);
      if (S.rainMesh.visible) { const c = camera.position; P.forEach((s, i) => { s[2] += dt * 3.4; if (s[2] >= 1) { const a = Math.random() * 6.28, r = 2 + Math.random() * 13; s[0] = c.x - Math.sin(camYaw) * 6 + Math.cos(a) * r; s[1] = c.z - Math.cos(camYaw) * 6 + Math.sin(a) * r; s[2] = Math.random() * .3; } const k = s[1] < S.insideZ ? .0001 : .012 + s[2] * .06; sp.setMatrixAt(i, m4.makeScale(k, 1, k).setPosition(s[0], .035, s[1])); }); sp.instanceMatrix.needsUpdate = true; } sp.visible = S.rainMesh.visible;
      for (const f of K.ticks) f(dt, inside, gust); }), 0); };
  return K;
}
