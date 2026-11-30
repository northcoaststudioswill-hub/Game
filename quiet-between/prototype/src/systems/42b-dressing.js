// ---------------------------------------------------------------- dressing: three generations of repairs
// Lore Bible: "old, patched, lived in, three generations of repairs on every wall." The clutter that makes a set feel used:
// the tug's mess, Lowmarket's square and lane, and the wreck-litter of a Harbor site. All of it against walls or out
// of the walking lines; only the big pieces block.
{ const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41), R = (a, b) => a + rr() * (b - a);
  const metal = c => mat(TEX.hull, c, .7, .55), plain = (c, r = .8, m = .2) => mat(null, c, r, m);
  const rivets = (x, y, z, w, h, axis, parent) => { const rm = plain(0x3a3630, .5, .8); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 4), rm);
      if (axis === 'x') s.position.set(x, y + v * (h / 2 - .05), z + u * (w / 2 - .05)); else s.position.set(x + u * (w / 2 - .05), y + v * (h / 2 - .05), z); parent.add(s); } };
  if (TG) { // the mess
    for (let i = 0; i < 7; i++) { const w = R(.5, 1.1), h = R(.4, .9), y = R(1.1, 2.6), z = R(-7.4, -.8), c = [0x6a6258, 0x7a6e5a, 0x5a5e62, 0x8a7a62, 0x55524a][i % 5];
      box(.02, h, w, metal(c), -4.47, y, z, level); rivets(-4.455, y, z, w, h, 'x', level); }
    for (const x of [-3.4, -2.9, 3.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 8, 6), plain(0x2a2826, .6, .5)); c.rotation.x = Math.PI / 2; c.position.set(x, 3.05, -4); level.add(c); }
    for (const [z, col] of [[-.8, 0x5a4a3a], [-1.4, 0x3a4a5a], [-2, 0x4a3a2a]]) { box(.12, .04, .04, M.beam, -4.42, 2.05, z, level); const bag = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .35, 4, 8), plain(col, .95, 0)); bag.position.set(-4.3, 1.62, z); level.add(bag); }
    const board = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#4a3a2a'; g.fillRect(0, 0, w, h); const note = (x, y, rot, lines, c = '#e8e0cc') => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.fillRect(-46, -30, 92, 60); g.fillStyle = '#2a2420'; g.font = '11px monospace'; lines.forEach((l, i) => g.fillText(l, -40, -14 + i * 13)); g.restore(); };
      note(60, 50, -.06, ['FILTER ROTA', 'MON  NOOR', 'TUE  RUSLAN', 'WED  —']); note(186, 46, .05, ['NO SINGING', 'IN THE MESS', '  — D. SEALER']); note(70, 140, .04, ['DEBT TO THE', 'CONCESSION:', `${(SAVE.debt ?? 4000)} h`], '#f0d8a0'); note(190, 138, -.08, ['MIDWATCH', 'LANTERN', 'FUND: 3 h']); }, false);
    { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .82), new THREE.MeshStandardMaterial({ map: board, roughness: .9 })); b.position.set(-2.8, 1.7, -.04); b.rotation.y = Math.PI; level.add(b); }
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(.22, .18, 16, 1, true), plain(0x3a3a34, .5, .7)); lamp.position.set(0, 2.55, -4.5); level.add(lamp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); bulb.position.set(0, 2.47, -4.5); level.add(bulb); box(.01, .5, .01, M.beam, 0, 2.85, -4.5, level);
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .09, 10), plain([0x8a3a2a, 0x3a6a8a, 0xb89a3a, 0x6a6a6a][i], .4, .6)); t.position.set(-.95 + (i % 2) * .11, .86 + Math.floor(i / 2) * .09, -4.15); level.add(t); }
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .1, 10), plain(0x2a2420, .9, 0)); cup.position.set(.7, .86, -4.85); level.add(cup);
  }
  if (LM) { // Lowmarket: awnings, goods, lantern strings across the lane
    const awn = [0xb8442a, 0x2a6a6a, 0xd8a040, 0x5a3a6a, 0x3a6a3a, 0xa86a2a];
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -2.6 - i * 4, a = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshStandardMaterial({ color: awn[(i + (sx > 0 ? 3 : 0)) % 6], roughness: .9, side: THREE.DoubleSide }));
      a.position.set(sx * 9.4, 3, z); a.rotation.set(0, sx * Math.PI / 2, 0); a.rotateX(-.5); scene.add(a);
      for (let k = 0; k < 3; k++) { const c = box(R(.35, .55), R(.25, .45), R(.35, .5), metal([0x8a7a52, 0x6a5a3a, 0x7a6a4a][k]), sx * R(8.7, 9.3), .2, z + R(-.9, .9), scene); c.position.y = c.geometry.parameters ? .2 : .2;
        for (let g = 0; g < 4; g++) { const gd = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), plain([0xc8a040, 0x8ab84a, 0xd86a3a, 0xe8e0c8][g], .7, 0)); gd.position.set(c.position.x + R(-.12, .12), .45, c.position.z + R(-.12, .12)); scene.add(gd); } }
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 10), plain(awn[(i + 2) % 6], .95, 0)); bolt.position.set(sx * 9.6, .55, z - 1.4); bolt.rotation.z = sx * .25; scene.add(bolt); }
    const lantM = new THREE.MeshBasicMaterial({ color: 0xffb060 });
    for (let z = -16; z > -29; z -= 3) { const line = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 7, 4), plain(0x2a2420)); line.rotation.z = Math.PI / 2; line.position.set(0, 4.1, z); scene.add(line);
      for (let x = -3; x <= 3; x += 1.2) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), lantM); l.position.set(x, 3.95 - Math.cos(x / 3.5 * Math.PI / 2) * .15, z); scene.add(l); } }
  }
  if (HB && !LD) { // a Harbor site: what a landing three centuries back leaves lying about
    const rust = c => mat(TEX.hull, c, .9, .45), acidM = new THREE.MeshBasicMaterial({ color: 0x9ab83a, transparent: true, opacity: .35, depthWrite: false });
    for (let i = 0; i < 14; i++) { const side = rr() < .5 ? -1 : 1, near = i < 6, x = side * (near ? R(13, 15.5) : R(17, 34)), z = R(-38, -6), k = i % 4;
      if (k === 0) { const t = new THREE.Mesh(new THREE.CylinderGeometry(R(.8, 1.3), R(.8, 1.3), R(2.5, 4), 14), rust(0x7a6a58)); t.rotation.set(R(-.4, .4), R(0, 3), Math.PI / 2 + R(-.3, .3)); t.position.set(x, R(.1, .5), z); scene.add(t); if (near) blockers.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.4, z1: z + 1.4 }); }
      if (k === 1) for (let r = 0; r < 4; r++) { const rib = box(.25, R(2.4, 3.6), .25, rust(0x5a5248), x + r * .9 * side, 1.2, z + R(-.2, .2), scene); rib.rotation.z = side * R(.3, .6); }
      if (k === 2) { const pnl = box(R(1.4, 2.4), .08, R(1, 1.6), rust(0x8a7a62), x, .06, z, scene); pnl.rotation.set(R(-.15, .15), R(0, 3), R(-.15, .15)); const st = new THREE.Mesh(new THREE.CircleGeometry(R(.3, .6), 14), acidM); st.rotation.x = -Math.PI / 2; st.position.set(x + R(-.3, .3), .12, z + R(-.3, .3)); scene.add(st); }
      if (k === 3) { const coil = new THREE.Mesh(new THREE.TorusGeometry(R(.35, .6), .07, 6, 20), plain(0x3a3632, .7, .6)); coil.rotation.x = Math.PI / 2 - R(0, .4); coil.position.set(x, .1, z); scene.add(coil); } }
  }
}
