// ---------------------------------------------------------------- combat helpers
function facingVec(yaw) { return [Math.sin(yaw), Math.cos(yaw)]; }
const SPARK_GEO = new THREE.BoxGeometry(.03, .03, .16), SPARK_MAT = {};
function spark(x, y, z, color = 0xffc070, n = 10, sp = 5) {
  if (fx.length > 160) n = Math.min(n, 3);
  if (n >= 4) puff(x, y, z, color, 1, .35 + n * .02, .35, 0, true); // the flash hangs a moment after the sparks go
  const mtl = SPARK_MAT[color] || (SPARK_MAT[color] = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2) }));
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(SPARK_GEO, mtl);
    const f = { m, vx: rnd(-sp, sp), vy: rnd(0, sp), vz: rnd(-sp, sp), life: rnd(.25, .5) }; m.position.set(x, y, z); m.lookAt(x + f.vx, y + f.vy, z + f.vz); scene.add(m); fx.push(f);
  }
}
// ---- impacts: dust and smoke puffs, flashes, debris that bounces, mud footprints, hit flashes on suits
const PUFF_TEX = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
const PUFFS = [], DUST = HB ? 0xbcae80 : MW ? 0x8c8272 : 0x9ca2a8;
function puff(x, y, z, color = DUST, n = 5, size = .7, life = .9, up = .8, glow = false) {
  for (let i = 0; i < n && PUFFS.length < 160; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color, transparent: true, opacity: 0, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !glow }));
    m.position.set(x + rnd(-.25, .25), y + rnd(0, .15), z + rnd(-.25, .25)); const s = size * rnd(.6, 1.1); m.scale.setScalar(s); m.material.rotation = rnd(0, 6); scene.add(m);
    const a = rnd(0, 6.28), sp = rnd(.4, 1.4) * (glow ? .2 : 1); PUFFS.push({ m, vx: Math.cos(a) * sp, vy: rnd(.2, 1) * up, vz: Math.sin(a) * sp, life: life * rnd(.75, 1.2), t: 0, s0: s, o0: glow ? 1 : .5, glow });
  }
}
const DEB_GEO = new THREE.BoxGeometry(.07, .03, .09), DEB_MAT = {};
function debris(x, y, z, n = 6, color = 0x55595e, sp = 3.5) {
  const mtl = DEB_MAT[color] || (DEB_MAT[color] = new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: .4 }));
  for (let i = 0; i < n && fx.length < 200; i++) { const m = new THREE.Mesh(DEB_GEO, mtl); m.position.set(x, y, z); m.scale.setScalar(rnd(.6, 2)); m.rotation.set(rnd(0, 6), rnd(0, 6), 0); scene.add(m);
    fx.push({ m, vx: rnd(-sp, sp), vy: rnd(.5, 1) * sp, vz: rnd(-sp, sp), life: rnd(1.6, 2.6), bounce: true, spin: rnd(-12, 12) }); }
}
const muzzle = (x, y, z) => { puff(x, y, z, 0xffb070, 1, .55, .1, 0, true); smoke(x, y, z, 2, .3, .45, 1.6); };
// footprints in Harbor's grit: the player's, and anybody walking with her, fading as the rain fills them
const PRINTS = [], PRINT_GEO = new THREE.PlaneGeometry(.17, .34).rotateX(-Math.PI / 2), PRINT_MAT = new THREE.MeshBasicMaterial({ color: 0x241e12, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
function footprint(o, side) {
  let pr; if (PRINTS.length >= 90) { pr = PRINTS.shift(); } else { pr = { m: new THREE.Mesh(PRINT_GEO, PRINT_MAT.clone()) }; scene.add(pr.m); }
  const rx = Math.cos(o.yaw) * .12 * side, rz = -Math.sin(o.yaw) * .12 * side;
  pr.m.position.set(o.x + rx, .012, o.z + rz); pr.m.rotation.y = o.yaw; pr.t = 0; pr.m.material.opacity = .6; PRINTS.push(pr);
}
function fxTick(dt) {
  for (let i = PUFFS.length - 1; i >= 0; i--) { const p = PUFFS[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { scene.remove(p.m); p.m.material.dispose(); PUFFS.splice(i, 1); continue; }
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vx *= .95; p.vz *= .95; p.vy *= .97;
    p.m.scale.setScalar(p.s0 * (1 + k * (p.glow ? .6 : 2.2))); p.m.material.opacity = p.o0 * (p.glow ? 1 - k : Math.min(1, k * 8) * Math.pow(1 - k, 1.4)); }
  const fade = HB && HBS.rainMesh && HBS.rainMesh.visible ? 1 / 14 : 1 / 30;
  for (const pr of PRINTS) { pr.t += dt; pr.m.material.opacity = Math.max(0, .6 * (1 - pr.t * fade)); }
  if (HB && G.phase === 'play') for (const o of [player, ...allies]) { // a print every stride on open ground
    if (o.z < (HBS.insideZ ?? -1e9) || (o.y || 0) > .1 || (o === player && ['ragdoll', 'down'].includes(o.state))) { o.lastPrint = null; continue; }
    if (!o.lastPrint) o.lastPrint = { x: o.x, z: o.z, s: 1 };
    if (Math.hypot(o.x - o.lastPrint.x, o.z - o.lastPrint.z) > .62) { o.lastPrint.s = -o.lastPrint.s; footprint(o, o.lastPrint.s); o.lastPrint.x = o.x; o.lastPrint.z = o.z;
      if (o === player && player.speed > 5 && Math.random() < .5) puff(o.x, .05, o.z, DUST, 1, .45, .6, .3); }
  }
  // a sprinting skid throws grit; wading through acid throws it too
  if (player.state === 'skid' && Math.random() < dt * 30) puff(player.x, .05, player.z, DUST, 1, .5, .6, .4);
  if (G.inAcid && player.speed > .5) { G.acidFx = (G.acidFx || 0) - dt; if (G.acidFx <= 0) { G.acidFx = .14; spark(player.x, .1, player.z, 0xd8ff40, 3, 1.6); puff(player.x, .05, player.z, 0xc8e050, 1, .45, .5, .3); } }
}
