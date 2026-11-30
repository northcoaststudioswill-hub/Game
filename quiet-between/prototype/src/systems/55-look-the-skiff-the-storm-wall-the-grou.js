// ================================================================ LOOK: the skiff, the storm wall, the ground, the tug lived in
if (HB && HBS.skiff) { const sk = HBS.skiff, glass = new THREE.MeshStandardMaterial({ color: 0x1a2a34, roughness: .05, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.4 });
  const can = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass); can.scale.set(1, .6, 1.2); can.position.set(0, 1.9, 1.3); sk.add(can);
  for (const sx of [-1, 1]) { box(.7, .7, 2.4, mat(TEX.hull, 0x8a8470, .7, .5), sx * 1.95, 1.1, -.6, sk); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.2, 1.8, 3), blending: THREE.AdditiveBlending, depthWrite: false })); g.position.set(sx * 1.95, 1.1, -1.9); g.scale.setScalar(.9); sk.add(g); HBS.skGlow = [...(HBS.skGlow || []), g]; }
  for (const [x, z] of [[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]]) box(.5, .08, .5, M.dark, x, .04, z, sk);
  for (const [x, c] of [[-1.62, 0xff3020], [1.62, 0x30ff60]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3) })); l.position.set(x, 1.6, 1.9); sk.add(l); HBS.skNav = [...(HBS.skNav || []), l]; }
  box(3.22, .16, 1, mat(null, paintHex(), .6, .3), 0, .62, 0, sk); }
if (HB && HBS.stormMat) { HBS.wallBolts = []; for (let i = 0; i < 6; i++) { const a = -.4 + Math.random() * 2.6, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(2.4, 2.6, 3.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0 }));
  s.position.set(Math.sin(a) * 620, rnd(80, 300), -40 + Math.cos(a) * 620); s.scale.set(rnd(60, 140), rnd(120, 240), 1); scene.add(s); HBS.wallBolts.push({ s, t: rnd(0, 8) }); } }
if (RN) { // the ground: rocks past the edges, wreckage scattered through the site
  const rg = lumpGeo(1, .35, 4), ri = new THREE.InstancedMesh(rg, mat(null, 0x6a6052, .95, .05), COARSE ? 40 : 80), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < ri.count; i++) { let x, z; do { x = rnd(-60, 60); z = rnd(-110, 10); } while (Math.abs(x) < 20 && z > -46 && z < 6); const s = rnd(.6, 3.4); ri.setMatrixAt(i, m4.compose(v.set(x, s * .25, z), q.setFromEuler(e.set(rnd(0, 3), rnd(0, 6), 0)), sc.set(s, s * rnd(.5, 1), s))); }
  scene.add(ri); const di = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .06, 1), mat(TEX.hull, 0x8a8478, .8, .5), COARSE ? 30 : 60);
  for (let i = 0; i < di.count; i++) { const x = rnd(-17, 17), z = rnd(-43, -9), s = rnd(.25, 1.1); di.setMatrixAt(i, m4.compose(v.set(x, .03, z), q.setFromEuler(e.set(rnd(-.15, .15), rnd(0, 6), rnd(-.15, .15))), sc.set(s, 1, s * rnd(.4, 1.6)))); } scene.add(di); }
if (TG) { // the tug, lived in
  const poster = (text, sub, bg, fg, x, y, z, ry, w = 1, h = 1.4) => { const t = canvasTex(256, 360, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = 'bold 30px monospace'; g.textAlign = 'center'; text.split('\n').forEach((l, i) => g.fillText(l, W / 2, 90 + i * 38)); g.font = '18px monospace'; g.fillText(sub, W / 2, H - 40);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .12})`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); } }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.position.set(x, y, z); m.rotation.y = ry; level.add(m); };
  poster('SEE THE\nFLOOR', 'MERIDIAN TRANSIT', '#2a4a5a', '#e8d9b0', -4.95, 1.9, 8.6, Math.PI / 2); poster('CONCESSION\nRULES\n1-40', 'BY ORDER', '#5a2a22', '#f0e0c0', 4.95, 1.9, -6.8, -Math.PI / 2, .8, 1.1);
  poster('NO\nCREDIT', 'CAPT. D. SEALER', '#e0d0a0', '#2a2018', -1.6, 1.7, -7.95, 0, .7, .9); poster('MIDWATCH\nWY 317', 'LOWMARKET', '#3a2a4a', '#ffd88a', 4.95, 1.9, 4.4, -Math.PI / 2, .8, 1.1);
  const bulbs = []; for (let z = 2.6; z < 9.8; z += .45) bulbs.push(Math.sin(z * 3) * .3, 2.55 - Math.abs(Math.sin(z * 1.3)) * .12, z);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3)); level.add(new THREE.Points(bg, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 1.8, .9), size: .35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  { const ql = new THREE.PointLight(0xffc68a, 6, 9, 1.6); ql.position.set(0, 2.3, 6); scene.add(ql); const cl = new THREE.PointLight(0x7fb4ff, 5, 6, 1.6); cl.position.set(0, 1.6, 15.6); scene.add(cl); const hl = new THREE.PointLight(0xffd8a0, 7, 10, 1.4); hl.position.set(-9.8, 3.6, -15); scene.add(hl); }
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(.4, .35, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3a34, side: THREE.DoubleSide, emissive: 0xffc070, emissiveIntensity: .3 })); lampShade.position.set(-9.8, 3.9, -15); level.add(lampShade); box(.03, .6, .03, M.dark, -9.8, 4.3, -15, level);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8a7a5a, wireframe: true })); net.position.set(-10.6, 1.4, -17.9); level.add(net);
  const sten = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(217,162,27,.8)'; g.font = 'bold 72px monospace'; g.fillText('HOLD · 120 T', 30, 96); }, false);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .9), new THREE.MeshBasicMaterial({ map: sten, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); st.rotation.x = -Math.PI / 2; st.position.set(-9.6, .02, -12.4); level.add(st);
  { const mug = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .1, 10), mat(null, 0xc8b8a0, .6, .1)); mug.position.set(1.6, 1.25, 15.9); level.add(mug); }
}
function hbVisTick(dt) {
  if (!HB) return; const S = HBS;
  if (S.wallBolts) for (const b of S.wallBolts) { b.t -= dt; if (b.t < 0) { b.s.material.opacity = Math.random() < .5 ? 1 : .6; b.t = rnd(2, 9) / (EVS.stormT > 0 ? 3 : 1); } else b.s.material.opacity = Math.max(0, b.s.material.opacity - dt * 6); }
  if (S.skNav) S.skNav.forEach((l, i) => { l.visible = ((G.t + i * .5) % 1.4) < .2; }); if (S.skGlow) for (const g of S.skGlow) g.scale.setScalar(.8 + (S.liftT > 0 || (S.dropT !== undefined && !S.landed) ? 1.4 : .2) + Math.random() * .2);
}
