// ===== lanterndome.js: Pocket Lantern has its own dome too, King Bibi's dome (an ellipse over the Lantern side).
// Mayor Glenn's Dome covers Mistake Bay. The two west/east gates face each other across a strip of countryside
// on the main drag; a south gate drops onto the Lantern Bypass. =====
const LD = { x: 175, z: 0, rx: 160, rz: 200, h: 120 };
function inLanternDome(x, z) { const a = (x - LD.x) / LD.rx, b = (z - LD.z) / LD.rz; return a * a + b * b < 1; }
const LD_GATES = [{ x: LD.x - LD.rx, z: 0, axis: 'x' }, { x: 170, z: LD.z + LD.rz * Math.sqrt(1 - ((170 - LD.x) / LD.rx) ** 2), axis: 'z' }];
function lanternDomePush(o, r) {
  const dx = o.x - LD.x, dz = o.z - LD.z, k = Math.sqrt((dx / LD.rx) ** 2 + (dz / LD.rz) ** 2); if (k < 0.001) return;
  const R = Math.hypot(dx, dz) / k, d = Math.hypot(dx, dz), wall = R; if (Math.abs(d - wall) > r + 0.8) return;
  if (Math.abs(o.z) < 8 && Math.abs(o.x - LD_GATES[0].x) < 12) return; // west gate on the main drag
  if (Math.abs(o.x - 170) < 7 && o.z > 150) return; // south gate
  const target = d < wall ? wall - r - 0.8 : wall + r + 0.8; o.x = LD.x + dx / d * target; o.z = LD.z + dz / d * target;
}
const _collide4 = collideStatic;
collideStatic = function (o, r) { const res = _collide4(o, r); lanternDomePush(o, r); return res; };
function buildLanternDome() {
  const geo = new THREE.SphereGeometry(1, 56, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false }));
  dome.scale.set(LD.rx, LD.h, LD.rz); dome.position.set(LD.x, 0, LD.z); dome.userData.noOutline = true; world.add(dome);
  const lines = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1, 26, 8, 0, Math.PI * 2, 0, Math.PI / 2)), new THREE.LineBasicMaterial({ color: 0xffd880, transparent: true, opacity: 0.32 }));
  lines.scale.copy(dome.scale); lines.position.copy(dome.position); world.add(lines);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 1.2 / LD.rx, 6, 120), M(0xc8a048)); rim.rotation.x = Math.PI / 2; rim.scale.set(LD.rx, LD.rz, LD.rx); rim.position.set(LD.x, 0.6, LD.z); rim.userData.noOutline = true; world.add(rim);
  LD_GATES.forEach((g0, i) => {
    const g = new THREE.Group(); g.position.set(g0.x, 0, g0.z); if (g0.axis === 'x') g.rotation.y = Math.PI / 2; world.add(g);
    box(1.8, 13, 1.8, 0xc8a048, -8.5, 6.5, 0, g); box(1.8, 13, 1.8, 0xc8a048, 8.5, 6.5, 0, g); box(19, 2.2, 2, 0xb08838, 0, 13, 0, g);
    cone(1.2, 2.2, 0xf0c030, 0, 15.2, 0, g); sph(0.8, 0xffe080, 0, 16.6, 0, g, { emissive: 0xffc040, emissiveIntensity: 1.2 });
    const s = signMesh(i === 0 ? ["KING BIBI'S DOME", 'POCKET LANTERN • WEST GATE'] : ["KING BIBI'S DOME", 'SOUTH GATE • TO THE BYPASS'], 10, 2.1, { bg: '#ffd866', fg: '#3a2a10' }); s.position.set(0, 13, 1.05); g.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = -1.05; g.add(s2);
    addOutlines(g, false);
    const c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y); [-8.5, 8.5].forEach(px => { const wx = g0.x + px * c, wz = g0.z - px * sn; COLL.push({ x0: wx - 1, x1: wx + 1, z0: wz - 1, z1: wz + 1 }); });
  });
}
const _bpg4 = buildPartyGate; buildPartyGate = function () { _bpg4(); buildLanternDome(); };
zoneName = function (x, z) {
  if (inLake(x, z)) return 'Wending Lake (Linda\'s)';
  if (inDome(x, z)) return "Mistake Bay (Mayor Glenn's Dome)";
  if (inLanternDome(x, z)) return "Pocket Lantern (King Bibi's Dome)";
  if (z > 185 && x > 45 && x < 160) return 'Sproutwild (outside the domes)';
  if (z > 175) return 'Lantern Bypass • the countryside';
  return 'Between the domes';
};
