// ===== interiors7.js (pass 7): WALK-IN SHOPS. Eight "dollhouse" rooms you can walk into on foot, built far off the map
// and shown with a cutaway camera. Each one is packed with the lore: what's on the walls, who's behind the counter, what they say. =====
const IN7 = { room: null, key: null, rooms: {}, mats: [], camX: 0, camY: 9, camZ: 0, fogN: 0, fogF: 0, ambT: 4, from: null };
const ROOM7_ROOT = new THREE.Group(); scene.add(ROOM7_ROOT);
const MAT7_ROOT = new THREE.Group(); scene.add(MAT7_ROOT);
const NIGEL7 = { name: 'NIGEL', col: '#ffd000' };
const ROOMS7 = {
  gas: { name: 'Gas-N-Go (inside)', W: 16, D: 12, floor: [0xe8e4d8, 0xc84a3a], wall: 0xf2dc9a, trim: 0xc03030, bg: 0x2a1c14, keeper: 'vern',
    amb: ['Two stars.', 'The slushie has been blue for nine years. That is not a flavor. That is a color.', 'Employee of the month. Nineteen ninety-eight. Still counts.', 'Air is free. Ice is not. Do not ask about the ice.', 'Kevin Two is not for sale. Kevin One is not discussed.', 'Welcome to Gas-N-Go. Don\'t.'] },
  garage: { name: "Zeke's Garage (inside)", W: 18, D: 13, floor: [0x8c8c88, 0x7c7c78], wall: 0x5a6a7a, trim: 0xe0a820, bg: 0x141820, keeper: 'zeke',
    amb: ['Works on my machine. My machine is also on fire.', 'I have nine users. Six are me.', 'The hatchback is in beta. Everything is in beta.', 'Do not touch the red cable. Or the blue one. They swapped.', 'I pushed a fix. The fix needs a fix.'] },
  brick: { name: "Brick's Market & Drain Daddies", W: 18, D: 13, floor: [0x2f5a5a, 0x386a6a], wall: 0x20a0a8, trim: 0xffd23a, bg: 0x0e1c20, keeper: 'brick',
    amb: ['Drain Daddies. We go deep. It\'s on the van, bro.', 'I\'ve got a guy. The guy is me.', 'Read my reviews, bro. Five stars. I wrote four of them.', 'Half up front. The other half is also up front.', 'Tie goes to the house. I am the house.', 'The raccoon is on salary. Do not make eye contact. He hates that.'] },
  townhall: { name: "Town Hall: the Mayor's Office", W: 18, D: 13, floor: [0x6a2e34, 0x5e2a30], wall: 0xece2cc, trim: 0x8a78c0, bg: 0x1c1420, keeper: 'glenn',
    amb: ['Approved. Pending me.', 'The coalition is me and a goose.', 'The Dome is temporary. Temporary is a feeling.', 'I always come back.', 'Next question. There are no more questions. Next question.'] },
  ch6: { name: 'Channel Six (studio)', W: 20, D: 13, floor: [0x2a2a3a, 0x24243a], wall: 0x1c2c62, trim: 0xffd000, bg: 0x08080e, keeper: null,
    amb: [] },
  house: { name: "Will & Erin's (inside)", W: 18, D: 13, floor: [0xb88a5a, 0xa87c50], wall: 0xf0e6d0, trim: 0x30a898, bg: 0x1a1612, keeper: 'louie',
    amb: ['IS IT PÂTÉ TIME?', 'BORK!', 'BORK. (that means pâté)', '(Louie stares at the pâté bowl like it owes him money.)'] },
  flowpros: { name: 'Flow Pros (the shop)', W: 20, D: 14, floor: [0x707070, 0x666666], wall: 0xe88020, trim: 0x2a2a2a, bg: 0x181410, keeper: 'marcus',
    amb: ['All gas, bro.', 'Rule one: do not touch the jar.', 'That\'s reportable, bro.', 'Lefty loosey. Righty also loosey if you\'re built different.', 'Derek parked the van in one try. He will tell you. He told me.'] },
  bottie: { name: "Lil Bottie's Studio", W: 16, D: 12, floor: [0x1e1e2e, 0x262638], wall: 0x2a2050, trim: 0x40a0ff, bg: 0x06060c, keeper: 'bottie',
    amb: ['ERROR 404: DIGNITY.', 'Clankin\' in the Cloud, baby. That\'s the album. That\'s the tour. That\'s the vibe.', 'Beep. That was a verse.', 'My server rack is my hype man.'] },
};
const ROOM7_KEYS = Object.keys(ROOMS7);
// ---------- room kit ----------
function roomKit7(R, g) {
  const K = {
    solid(x, z, w, d) { R.solids.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); },
    spot(x, z, label, go, r = 1.9) { R.spots.push({ lx: x, lz: z, r, label, go }); const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 20), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.03, z); g.add(ring); R.rings.push(ring); },
    wallSign(lines, w, h, x, y, opt, z) { const s = signMesh(lines, w, h, opt || {}); s.position.set(x, y, z ?? -R.D / 2 + 0.17); g.add(s); return s; },
    sideSign(lines, w, h, side, z, y, opt) { const s = signMesh(lines, w, h, opt || {}); s.position.set(side * (R.W / 2 - 0.17), y, z); s.rotation.y = -side * Math.PI / 2; g.add(s); return s; },
    puppet(id, x, z, yaw = 0, look) { const r = look ? makeRig(look) : rigFor(id); r.root.position.set(x, 0, z); r.root.rotation.y = yaw; g.add(r.root); R.puppets.push({ id, r, x, z, yaw }); return r; },
    pickup(k, x, z) { return addPickup7(k, R.cx + x, R.cz + z, 0, R.key); },
    glow(w, h, d, col, x, y, z, k = 1) { return box(w, h, d, col, x, y, z, g, { emissive: col, emissiveIntensity: k }); },
  };
  return K;
}
function buildRoom7(key) {
  if (IN7.rooms[key]) return IN7.rooms[key];
  const def = ROOMS7[key], i = ROOM7_KEYS.indexOf(key), W = def.W, D = def.D;
  const g = new THREE.Group(); g.position.set(1500 + i * 60, 0, 1500); ROOM7_ROOT.add(g);
  const R = { key, def, g, W, D, cx: g.position.x, cz: g.position.z, solids: [], spots: [], rings: [], puppets: [], tick: [] };
  const K = roomKit7(R, g);
  // shell: tiled floor, three tall walls, a low front wall with a doorway (the camera looks in over it)
  box(W, 0.2, D, def.floor[0], 0, -0.1, 0, g);
  for (let x = -W / 2 + 1; x < W / 2; x += 2) for (let z = -D / 2 + 1; z < D / 2; z += 2) if (((x + z) / 2 & 1) === 0) box(1.98, 0.02, 1.98, def.floor[1], x, 0.01, z, g);
  box(W + 0.6, 4.8, 0.3, def.wall, 0, 2.4, -D / 2, g); box(W + 0.6, 0.35, 0.34, def.trim, 0, 0.17, -D / 2 + 0.02, g); box(W + 0.6, 0.25, 0.34, def.trim, 0, 4.7, -D / 2 + 0.02, g);
  [-1, 1].forEach(s => { box(0.3, 4.8, D, def.wall, s * W / 2, 2.4, 0, g); box(0.34, 0.35, D, def.trim, s * (W / 2 - 0.02), 0.17, 0, g); });
  const seg = (W - 3.2) / 2; [-1, 1].forEach(s => { box(seg, 0.9, 0.3, def.wall, s * (1.6 + seg / 2), 0.45, D / 2, g); box(seg, 0.12, 0.36, def.trim, s * (1.6 + seg / 2), 0.92, D / 2, g); box(0.3, 2.8, 0.36, def.trim, s * 1.7, 1.4, D / 2, g); });
  const ex = signMesh(['EXIT ▼'], 1.6, 0.42, { bg: '#1a1420', fg: '#7dff8a' }); ex.position.set(0, 2.95, D / 2); g.add(ex);
  box(2.6, 0.04, 1.4, 0x4a3020, 0, 0.03, D / 2 - 0.9, g);
  BUILD7[key](g, R, K, W, D);
  addOutlines(g, true);
  IN7.rooms[key] = R; return R;
}
// furniture helpers shared by the rooms
function shelf7(g, x, z, w, rows, cols) { box(w, 2.2, 0.8, 0x7a5a3a, x, 1.1, z, g); for (let r = 0; r < rows; r++) { box(w, 0.06, 0.84, 0x5a3a20, x, 0.4 + r * 0.6, z, g); for (let c = 0; c < cols; c++) box(w / cols * 0.7, 0.42, 0.5, pick([0xe85a4a, 0x4ab0e8, 0xf0c020, 0x60c050, 0xe080c0, 0xffffff]), x - w / 2 + (c + 0.5) * w / cols, 0.66 + r * 0.6, z, g); } }
function plant7(g, x, z, s = 1) { cyl(0.32 * s, 0.5 * s, 0xc06a3a, x, 0.25 * s, z, g); sph(0.5 * s, 0x4aa040, x, 0.8 * s, z, g); sph(0.35 * s, 0x5ac050, x + 0.2 * s, 1.1 * s, z - 0.1, g); }
function frame7(g, lines, w, h, x, y, z, bg, fg) { box(w + 0.2, h + 0.2, 0.08, 0x5a3a20, x, y, z - 0.03, g); const s = signMesh(lines, w, h, { bg, fg }); s.position.set(x, y, z + 0.02); g.add(s); return s; }
function goose7(g, x, y, z, yaw = 0) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = yaw; g.add(q); const b = sph(0.5, 0xf4f4f0, 0, 0.5, 0, q); b.scale.set(0.8, 0.7, 1.2); cyl(0.11, 0.8, 0xf4f4f0, 0, 1.0, 0.45, q); sph(0.18, 0xf4f4f0, 0, 1.45, 0.5, q); cone(0.08, 0.3, 0xf09020, 0, 1.43, 0.75, q).rotation.x = Math.PI / 2; sph(0.04, 0x111111, 0.1, 1.5, 0.6, q); sph(0.04, 0x111111, -0.1, 1.5, 0.6, q); return q; }
const BUILD7 = {
  gas(g, R, K, W, D) {
    // counter, register, hot dog roller
    box(6, 1.1, 1.2, 0xc03030, -3.2, 0.55, -2.4, g); box(6.2, 0.12, 1.4, 0xf0f0f0, -3.2, 1.16, -2.4, g); K.solid(-3.2, -2.4, 6.2, 1.4);
    box(0.8, 0.5, 0.6, 0x3a3a3a, -4.8, 1.47, -2.4, g); K.glow(0.5, 0.25, 0.05, 0x40ff80, -4.8, 1.6, -2.08, 0.8);
    box(1.4, 0.3, 0.7, 0xc0c0c0, -1.6, 1.37, -2.4, g); for (let i = 0; i < 5; i++) { const h = cyl(0.07, 1.1, 0xc87050, -1.6, 1.58, -2.65 + i * 0.13, g); h.rotation.z = Math.PI / 2; R.tick.push(dt => h.rotation.x += dt * 3); }
    K.puppet('vern', -3.4, -4.1, 0);
    // the slushie machine, still BLUE
    box(2.2, 2.4, 1.0, 0xd8d8d8, 4.8, 1.2, -5.1, g); [4.3, 5.3].forEach((x, j) => { const t = cyl(0.42, 1.0, 0x2a70ff, x, 1.85, -4.75, g, { emissive: 0x1040c0, emissiveIntensity: 0.5 }); R.tick.push(dt => { t.rotation.y += dt * (j ? 2 : -2); }); });
    const sl = signMesh(['BLUE', 'SINCE 2017'], 2.0, 0.6, { bg: '#2a70ff', fg: '#fff' }); sl.position.set(4.8, 2.75, -4.58); g.add(sl); K.solid(4.8, -5.1, 2.3, 1.1);
    // Brocoin Cola cooler on the right wall
    box(1.2, 3.0, 3.6, 0x303a48, W / 2 - 0.75, 1.5, -1.2, g); K.glow(0.06, 2.4, 3.2, 0x9fe8ff, W / 2 - 1.37, 1.5, -1.2, 0.35); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cyl(0.12, 0.42, pick([0x8a3020, 0xe0b020, 0x20a060]), W / 2 - 1.1, 0.5 + r * 0.6, -2.6 + c * 0.55, g);
    K.sideSign(['BROCOIN COLA', 'NOW 40% COIN'], 3, 0.6, 1, -1.2, 3.35, { bg: '#e0b020', fg: '#3a1a0a' }); K.solid(W / 2 - 0.75, -1.2, 1.3, 3.7);
    // aisles
    shelf7(g, -2.5, 1.4, 4, 3, 5); shelf7(g, 2.5, 1.4, 4, 3, 5); K.solid(-2.5, 1.4, 4.1, 0.9); K.solid(2.5, 1.4, 4.1, 0.9);
    frame7(g, ['EMPLOYEE OF THE MONTH', 'VERN', '1998'], 2.4, 1.3, -5.6, 3.1, -D / 2 + 0.2, '#fff3c0', '#5a3a20');
    K.wallSign(['AIR IS FREE.', 'ICE IS NOT.'], 2.6, 0.9, 0.6, 3.2, { bg: '#c03030', fg: '#fff' });
    K.wallSign(['NO LOITERING', '(VERN)'], 1.8, 0.6, 2.9, 1.6, { bg: '#fff', fg: '#c03030' });
    K.sideSign(['KEY IS', 'ON THE BRICK'], 1.6, 0.7, -1, 2.0, 2.4, { bg: '#fff8e0', fg: '#222' }); box(0.5, 0.25, 0.3, 0xa04030, -W / 2 + 0.5, 1.4, 2.0, g); cyl(0.3, 0.06, 0xc0c0c0, -W / 2 + 0.5, 1.56, 2.0, g);
    K.spot(-3.4, -1.3, 'TALK: VERN', () => talk([['vern', pick(['Welcome to Gas-N-Go. Don\'t.', 'You again. Two stars.', 'Pump four eats quarters. Pump three eats people. Kidding. Mostly.'])], ['vern', pick(['The hot dogs have been rolling since breakfast. Which breakfast is unclear.', 'If you need the bathroom key, it\'s on the hubcap. The hubcap is on the brick. Find the brick.', 'Kevin Two out front is a hot dog. He is also a landmark. He has more reviews than I do.'])]]));
    K.spot(4.8, -3.7, 'BUY: BLUE SLUSHIE x8 ($5)', () => { if (S.coins < 5) { say('vern', 'Five bucks. The slushie does not do credit. The slushie does not do anything.', 2); return; } S.coins -= 5; giveW7('slushie'); say('vern', 'Blue. It\'s always blue. Throw it, drink it, I don\'t care. Two stars.', 2.2); });
    K.spot(-5.6, -4.6, 'LOOK: EMPLOYEE OF THE MONTH', () => talk([['you', 'The frame says VERN. 1998. The photo is a slightly younger Vern making the exact same face.'], ['vern', 'Still counts. Nobody else was nominated. Nobody else worked here.']]));
    K.spot(-W / 2 + 1.6, 2.0, 'LOOK: THE KEY', () => { if (!S.vernKey7) { S.vernKey7 = 1; addCoins(10); toast('FOUND THE BATHROOM KEY +$10', 1.6); } talk([['you', 'A bathroom key zip-tied to a hubcap, zip-tied to a brick. Under it: a tip jar with a note. "FOR THE BRICK."'], ['vern', 'Don\'t take the brick. The brick is the system.']]); });
    K.spot(W / 2 - 2.0, -1.2, 'LOOK: BROCOIN COLA', () => talk([['you', 'Brocoin Cola. "Now 40% coin." There is a coin at the bottom of every can. Nobody has finished a can.'], ['vern', 'Lil Cache sponsors the cooler. He paid in Brocoin. I can\'t spend Brocoin. I put it in the cooler.']]));
  },
  garage(g, R, K, W, D) {
    // car lift with the hatchback up on it
    [-1, 1].forEach(s => box(0.4, 3.4, 0.4, 0xe0c020, -3 + s * 2.6, 1.7, -3.2, g)); box(5.8, 0.18, 2.4, 0x606060, -3, 1.8, -3.2, g);
    const hb = new THREE.Group(); hb.position.set(-3, 2.0, -3.2); g.add(hb); box(4.0, 1.0, 2.0, 0xe0a820, 0, 0.6, 0, hb); box(2.4, 0.8, 1.9, 0xe0a820, -0.3, 1.4, 0, hb); box(0.06, 0.6, 1.6, 0x9fd8ff, 0.92, 1.4, 0, hb);
    [-1.3, 1.3].forEach(x => [-1, 1].forEach(z => { const w = cyl(0.42, 0.3, 0x1a1a1a, x, 0.1, z * 1.0, hb); w.rotation.x = Math.PI / 2; }));
    const tag = signMesh(['v0.0.9 (BETA)'], 1.8, 0.4, { bg: '#1a1420', fg: '#e0a820' }); tag.position.set(-3, 0.5, -1.95); g.add(tag); K.solid(-3, -3.2, 6.2, 2.6);
    // pegboard of tools
    box(5, 2.6, 0.1, 0xc8a070, 4.6, 2.6, -D / 2 + 0.2, g); for (let i = 0; i < 9; i++) { const t = box(0.12, rand(0.6, 1.1), 0.08, pick([0xc03028, 0x9aa4b0, 0x2a2a2a, 0xe0a820]), 2.6 + i * 0.5, 2.5 + rand(-0.3, 0.3), -D / 2 + 0.3, g); t.rotation.z = rand(-0.3, 0.3); }
    // desk with three monitors
    box(4.6, 1.0, 1.5, 0x4a3a2a, 4.6, 0.5, 2.2, g); K.solid(4.6, 2.2, 4.8, 1.7);
    const mons = [['WORKS ON', 'MY MACHINE'], ['9 USERS', '(6 ARE ME)'], ['BUILD:', 'FAILING']];
    mons.forEach((l, j) => { box(1.3, 0.9, 0.1, 0x1a1a1a, 3.2 + j * 1.4, 1.65, 1.8, g); const s = signMesh(l, 1.15, 0.75, { bg: j === 2 ? '#3a0a0a' : '#0a2a1a', fg: j === 2 ? '#ff6060' : '#7dff8a', border: false }); s.position.set(3.2 + j * 1.4, 1.65, 1.86); s.rotation.y = Math.PI; g.add(s); if (j === 2) R.tick.push(() => s.visible = (T * 2 | 0) % 2 === 0); });
    K.puppet('zeke', 4.6, 3.6, Math.PI);
    // patch notes corkboard
    box(3.0, 2.0, 0.1, 0xb8885a, -W / 2 + 0.2 + 0.05, 2.6, 2.4, g).rotation.y = Math.PI / 2;
    K.sideSign(['PATCH NOTES v0.0.9', '- snake 40% longer', '- fixed bug (unclear)', '- added bug (on purpose)'], 2.7, 1.7, -1, 2.4, 2.6, { bg: '#fff8e0', fg: '#222', size: 30 });
    K.wallSign(["ZEKE'S GARAGE", 'IT COMPILES'], 3.4, 1.0, -3, 4.0, { bg: '#e0a820', fg: '#1a1420' });
    // oil drums, tire stack
    [[6.8, -1.5], [7.6, -0.8]].forEach(([x, z]) => cyl(0.55, 1.4, 0x2a5aa0, x, 0.7, z, g)); K.solid(7.2, -1.1, 2.2, 2);
    for (let i = 0; i < 4; i++) { const t = cyl(0.6, 0.35, 0x1a1a1a, -7, 0.2 + i * 0.36, 3.6, g); } K.solid(-7, 3.6, 1.3, 1.3);
    K.pickup('snake', -6.4, 0.5);
    K.spot(4.6, 0.6, 'GARAGE: CARS / REPAIR', () => carShop('garage'));
    K.spot(2.2, 3.4, 'TALK: ZEKE', () => talk([['zeke', pick(['Works on my machine. My machine is also on fire.', 'I have nine users. Six are me. The other three are bots. One of the bots is Bottie, and he\'s a power user.', 'I\'m rewriting the garage in a new framework. The garage is now a single page app.'])], ['zeke', pick(['The drain snake by the tires is patched. 40% longer. The other 60% is vibes.', 'If the hatchback makes a noise, that\'s a feature. If it makes two noises, that\'s a roadmap.', 'Brick wants a website. I told him I\'ve got a guy. The guy is me. He said that\'s his line.'])]]));
    K.spot(-W / 2 + 1.6, 2.4, 'LOOK: PATCH NOTES', () => talk([['you', 'PATCH NOTES v0.0.9: drain snake 40% longer. Fixed a bug (unclear which). Added a bug (on purpose, "for balance").'], ['zeke', 'Known issues: everything. Wontfix: also everything.']]));
  },
  brick(g, R, K, W, D) {
    // the plunger wall
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = -7 + c * 0.9, y = 1.6 + r * 1.0, z = -D / 2 + 0.35; cyl(0.04, 0.7, 0xb07840, x, y + 0.1, z, g); const cu = cone(0.2, 0.25, pick([0xd83030, 0xd83030, 0xffd23a, 0x2a2a2a]), x, y - 0.35, z, g); cu.rotation.x = Math.PI; }
    K.wallSign(['DRAIN DADDIES', 'WE GO DEEP'], 4.4, 1.2, -3.4, 4.3, { bg: '#ffd23a', fg: '#0e3a40' });
    K.wallSign(["I'VE GOT A GUY.", 'THE GUY IS ME.'], 3.6, 1.1, 4.4, 3.6, { bg: '#0e3a40', fg: '#ffd23a' });
    // counter + Brick
    box(5.4, 1.1, 1.2, 0x2a2a2a, 3.8, 0.55, -2.2, g); box(5.6, 0.1, 1.4, 0xffd23a, 3.8, 1.15, -2.2, g); K.solid(3.8, -2.2, 5.6, 1.4);
    K.puppet('brick', 3.8, -3.9, 0);
    // the raccoon employee (on salary)
    const rc = new THREE.Group(); rc.position.set(6.2, 1.2, -2.2); g.add(rc); const rb = sph(0.4, 0x7a7a80, 0, 0.35, 0, rc); rb.scale.set(1, 0.9, 1.2); sph(0.3, 0x7a7a80, 0, 0.85, 0.15, rc); box(0.5, 0.12, 0.05, 0x1a1a1a, 0, 0.9, 0.42, rc); sph(0.06, 0xffffff, 0.12, 0.92, 0.45, rc); sph(0.06, 0xffffff, -0.12, 0.92, 0.45, rc); cone(0.1, 0.18, 0x7a7a80, 0.18, 1.12, 0.1, rc); cone(0.1, 0.18, 0x7a7a80, -0.18, 1.12, 0.1, rc); for (let i = 0; i < 4; i++) sph(0.13, i % 2 ? 0x2a2a2a : 0x9a9aa0, 0, 0.3 + i * 0.05, -0.45 - i * 0.18, rc);
    const nt = signMesh(['EMPLOYEE'], 0.7, 0.22, { bg: '#fff', fg: '#222' }); nt.position.set(0, 0.45, 0.5); rc.add(nt); R.tick.push(() => rc.rotation.y = Math.sin(T * 0.7) * 0.6);
    // reviews board
    frame7(g, ['REVIEWS ★★★★★', '"Great guy." — Brick', '"Went deep." — B.', '"5/5 would plunge" — Brick', '"ok" — Vern'], 3.2, 2.0, 4.4, 1.7, -D / 2 + 0.2, '#fff8e0', '#222');
    // TIE GOES TO THE HOUSE slot machine
    box(1.4, 2.4, 1.0, 0x8a2a8a, -7.6, 1.2, 0.4, g); K.glow(1.0, 0.5, 0.05, 0xffd23a, -7.6, 1.7, 0.92, 0.6); box(0.08, 0.7, 0.08, 0xc0c0c0, -6.85, 1.6, 0.4, g); sph(0.12, 0xd83030, -6.85, 2.0, 0.4, g);
    const sm = signMesh(['TIE GOES', 'TO THE HOUSE'], 1.3, 0.55, { bg: '#ffd23a', fg: '#5a1a5a' }); sm.position.set(-7.6, 2.75, 0.92); g.add(sm); K.solid(-7.6, 0.4, 1.5, 1.1);
    // outfits rack
    box(3.2, 0.08, 0.08, 0xc0c0c0, -2, 2.2, 1.6, g); [-1, 1].forEach(s => box(0.08, 2.2, 0.08, 0xc0c0c0, -2 + s * 1.6, 1.1, 1.6, g)); for (let i = 0; i < 6; i++) box(0.4, 1.1, 0.5, pick([0x20a0a8, 0xe88020, 0x9070d0, 0xffd23a, 0xd84878]), -3.2 + i * 0.48, 1.5, 1.6, g); K.solid(-2, 1.6, 3.4, 0.6);
    // Gary's corner: lawn chair, the cooler, the man himself
    box(1.2, 0.1, 1.1, 0x40a050, -6.4, 0.6, 4.2, g); box(1.2, 1.0, 0.1, 0x40a050, -6.4, 1.1, 3.7, g); K.puppet('gary', -6.4, 4.2, Math.PI * 0.85); K.solid(-6.4, 4.2, 1.4, 1.4);
    const gs = signMesh(["GARY'S CORNER"], 1.8, 0.4, { bg: '#b08850', fg: '#fff' }); gs.position.set(-W / 2 + 0.17, 2.4, 4.2); gs.rotation.y = Math.PI / 2; g.add(gs);
    K.pickup('cooler', -4.6, 4.6); K.pickup('plunger', 0.6, -3.6);
    K.spot(3.8, -0.6, 'TALK: BRICK', () => talk([['brick', pick(['Drain Daddies. We go deep. It\'s on the van, bro.', 'Welcome to the market, bro. Everything is for sale. The raccoon is not for sale. The raccoon is management.', 'You need a plunger. Everybody needs a plunger. Most people need two. I\'ve got a guy.'])], ['brick', pick(['Plunger\'s by the counter. Third hit, you pull. That\'s the FULL FLUSH. That\'s trademarked. I trademarked it with a marker.', 'Read my reviews, bro. Five stars. I wrote four of them. Vern wrote the other one.', 'Half up front. The other half is also up front. Math, bro.'])]]));
    K.spot(-1.9, 2.8, "OUTFITS (BRICK'S RACK)", () => brickShop());
    K.spot(-7.6, 1.8, 'PLAY: TIE GOES TO THE HOUSE ($10)', () => slot7());
    K.spot(6.2, -0.7, 'LOOK: THE RACCOON', () => talk([['you', 'A raccoon in a name tag that says EMPLOYEE. It stares at you. It is clearly on the clock.'], ['brick', 'That\'s Dennis. Dennis does inventory. Dennis eats inventory. It evens out.']]));
    K.spot(-5.4, 3.2, 'TALK: GARY', () => talk([['gary', '(Gary looks up from his lawn chair. He considers you. He nods once.)'], ['gary', '(Gary taps the cooler. Then he points at you. Then the cooler. The message is clear: take a cold one. Or several.)']]));
    K.spot(4.4, -4.6, 'READ: REVIEWS', () => talk([['you', 'Five reviews. Five stars. "Great guy." "Went deep." "5/5 would plunge." All signed "Brick." The fifth says "ok" and is signed "Vern."'], ['brick', 'Vern\'s a tough grader, bro.']]));
  },
  townhall(g, R, K, W, D) {
    box(10, 0.04, 6, 0xb8a8e8, 0, 0.03, -1.4, g); box(9.6, 0.05, 5.6, 0x8a78c0, 0, 0.04, -1.4, g);
    // big desk + Glenn + the stamp
    box(5.2, 1.15, 1.8, 0x5a3420, 0, 0.58, -3.2, g); box(5.4, 0.1, 2.0, 0x3a2012, 0, 1.18, -3.2, g); K.solid(0, -3.2, 5.4, 2.0);
    K.puppet('glenn', 0, -4.8, 0);
    const st = new THREE.Group(); st.position.set(1.2, 1.23, -3.0); g.add(st); cyl(0.3, 0.12, 0xd83030, 0, 0.06, 0, st); cyl(0.08, 0.35, 0x3a2012, 0, 0.3, 0, st); sph(0.15, 0x3a2012, 0, 0.5, 0, st);
    const ap = signMesh(['APPROVED.', 'PENDING ME.'], 1.4, 0.55, { bg: '#fff8e0', fg: '#c02020' }); ap.rotation.x = -Math.PI / 2; ap.position.set(-0.8, 1.25, -2.8); g.add(ap);
    box(0.6, 0.18, 0.2, 0xffd23a, -1.9, 1.32, -2.45, g); const np = signMesh(['MAYOR GLENN'], 1.2, 0.26, { bg: '#ffd23a', fg: '#3a2012' }); np.position.set(-1.9, 1.4, -2.3); g.add(np);
    // the coalition (a goose in a chair)
    box(1.4, 0.15, 1.3, 0x8a78c0, 4.6, 0.7, -2.2, g); box(1.4, 1.4, 0.15, 0x8a78c0, 4.6, 1.3, -2.85, g); [-0.6, 0.6].forEach(x => box(0.1, 0.7, 0.1, 0x3a2012, 4.6 + x, 0.35, -2.2, g));
    const gz = goose7(g, 4.6, 0.75, -2.2, -0.3); R.tick.push(() => { gz.rotation.y = -0.3 + Math.sin(T * 1.3) * 0.4; });
    const cs = signMesh(['THE COALITION'], 1.5, 0.35, { bg: '#fff', fg: '#3a2012' }); cs.position.set(4.6, 2.3, -2.78); g.add(cs); K.solid(4.6, -2.2, 1.6, 1.5);
    // flags, podium
    [-W / 2 + 1, W / 2 - 1].forEach(x => { cyl(0.05, 3.6, 0xc0a040, x, 1.8, -D / 2 + 1, g); box(1.4, 0.9, 0.04, 0x8a78c0, x + 0.7 * Math.sign(-x), 3.1, -D / 2 + 1, g); K.solid(x, -D / 2 + 1, 0.4, 0.4); });
    box(1.4, 1.3, 1.0, 0x5a3420, -5, 0.65, 2.4, g); const pd = signMesh(['NEXT', 'QUESTION'], 1.2, 0.6, { bg: '#8a78c0', fg: '#fff' }); pd.position.set(-5, 0.75, 2.92); g.add(pd); K.solid(-5, 2.4, 1.5, 1.1);
    // framed document, Recount-O-Matic, portrait
    frame7(g, ['OFFICIAL NOTICE', 'THE DOME IS', 'TEMPORARY', '(signed) Glenn'], 2.4, 1.7, -4.4, 2.8, -D / 2 + 0.2, '#fff8e0', '#3a2012');
    box(1.8, 2.4, 1.2, 0x606870, 6.6, 1.2, 2.6, g); for (let i = 0; i < 6; i++) { const l = K.glow(0.18, 0.18, 0.05, pick([0xff4040, 0x40ff40, 0xffd23a]), 6.0 + (i % 3) * 0.6, 1.8 + (i / 3 | 0) * 0.4, 2.0 - 0.6 + 0.02); l.position.z = 1.98; R.tick.push(() => l.visible = Math.sin(T * 5 + i * 1.7) > -0.2); }
    const ro = signMesh(['RECOUNT-O-MATIC', 'RESULT: GLENN'], 1.7, 0.6, { bg: '#2a2a2a', fg: '#7dff8a' }); ro.position.set(6.6, 0.9, 2.0 - 0.6 + 0.02); g.add(ro); K.solid(6.6, 2.6, 1.9, 1.3);
    box(2.0, 2.4, 0.08, 0xc0a040, 3.6, 3.1, -D / 2 + 0.18, g);
    try { if (PORTRAITS.glenn) { const tx = new THREE.TextureLoader().load(PORTRAITS.glenn); tx.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.1), new THREE.MeshBasicMaterial({ map: tx })); pm.position.set(3.6, 3.1, -D / 2 + 0.24); g.add(pm); } } catch (e) { }
    // Kael, the clerk, at a side desk with the visitor log
    box(2.2, 1.0, 1.0, 0x5a3420, -5.2, 0.5, -1.6, g); K.solid(-5.2, -1.6, 2.3, 1.1); K.puppet('kael', -6.6, -1.6, Math.PI / 2); box(0.8, 0.05, 0.6, 0xfff8e0, -5.2, 1.03, -1.6, g);
    K.spot(0, -1.4, 'TALK: MAYOR GLENN', () => talk([['glenn', pick(['Approved. Pending me.', 'Welcome to my office. It\'s also the town\'s office. It\'s mostly my office.', 'You have five minutes. I have all of the minutes.'])], ['glenn', pick(['The Dome is temporary. I\'ve said that every day for a long time. Consistency is leadership.', 'The coalition supports me. Fully. Honk once if you agree. ... The goose honked. That\'s a mandate.', 'People say I always come back. I never left. That\'s the trick.'])]]));
    K.spot(4.6, -0.6, 'LOOK: THE COALITION', () => { SFX.honk ? SFX.honk() : SFX.horn(); talk([['you', 'A goose sits in a velvet chair under a sign that reads THE COALITION. It hisses at you with total authority.'], ['glenn', 'The coalition is me and a goose. The goose is the swing vote. Don\'t look it in the eye.']]); });
    K.spot(1.2, -1.6, 'USE: THE STAMP', () => { if (!S.stamp7) { S.stamp7 = 1; addCoins(12); } tone(90, 0.12, 'square', 0.15); shake(0.15); word7(R.cx + 1.2, 2.6, R.cz - 3, 'APPROVED!', '#ff6060', 3); say('glenn', 'Did you just approve something? Pending me. That\'s pending me.', 2.2); });
    K.spot(6.6, 0.6, 'USE: RECOUNT-O-MATIC', () => { tone(400, 0.08, 'square', 0.06); tone(600, 0.08, 'square', 0.06, 0.1); tone(800, 0.2, 'square', 0.06, 0.2); talk([['you', 'You press RECOUNT. The machine whirs, prints a receipt, and the receipt says GLENN. You press it again. GLENN. The receipt is pre-printed.'], ['glenn', 'Every vote counts. The machine counts them. The machine has opinions.']]); });
    K.spot(-4.0, -1.6, 'TALK: KAEL (THE CLERK)', () => talk([['kael', 'Sign the visitor log, please. Name, time, reason for visit.'], ['kael', 'Every visit to this office is recorded. Every one. I keep the records. Someone has to.']]));
    K.spot(-4.4, -4.6, 'READ: THE NOTICE', () => talk([['you', '"OFFICIAL NOTICE: THE DOME IS TEMPORARY." The paper has yellowed. The frame has been re-dusted many times.']]));
  },
  ch6(g, R, K, W, D) {
    // backdrop: city skyline sign + big CHANNEL SIX logo
    K.wallSign(['CHANNEL SIX'], 6, 1.4, 0, 3.6, { bg: '#ffd000', fg: '#1c2c62' }); K.wallSign(['NEWS AT WHENEVER'], 4, 0.6, 0, 2.4, { bg: '#1c2c62', fg: '#ffd000' });
    for (let i = 0; i < 9; i++) { const h = rand(0.8, 2.2); K.glow(1.0, h, 0.06, 0x2a3a8a, -8 + i * 2, 0.5 + h / 2, -D / 2 + 0.2, 0.25); }
    // the blue desk, Hal and Nigel
    box(7, 1.1, 1.6, 0x2050c0, 0, 0.55, -2.6, g); box(7.2, 0.1, 1.8, 0xffd000, 0, 1.15, -2.6, g); K.solid(0, -2.6, 7.2, 1.8);
    const halLook = { top: 0x2a2a3a, bot: 0x2a2a3a, tie: 0xffd000, hc: 0x5a3a22, brow: 0x3a2a1a };
    const nigLook = { top: 0x6a2030, bot: 0x2a2a3a, tie: 0xffffff, hc: 0xe0c070, glasses: 1 };
    K.puppet('hal', -1.6, -3.8, 0, halLook); K.puppet('nigel', 1.6, -3.8, 0, nigLook);
    [-1.6, 1.6].forEach((x, j) => { const s = signMesh([j ? 'NIGEL' : 'HAL'], 1.2, 0.3, { bg: '#ffd000', fg: '#1c2c62' }); s.position.set(x, 0.75, -1.68); g.add(s); });
    // ON AIR light
    const oa = signMesh(['ON AIR'], 1.6, 0.5, { bg: '#c01010', fg: '#fff' }); oa.position.set(5.6, 4.0, -D / 2 + 0.17); g.add(oa); R.tick.push(() => oa.material.color.setScalar(0.55 + Math.abs(Math.sin(T * 2)) * 0.45));
    // Camera Two (HI MOM) and the teleprompter
    const cam = new THREE.Group(); cam.position.set(-3, 0, 2.2); g.add(cam); [0, 2.1, 4.2].forEach(a => { const l = cyl(0.04, 1.6, 0x2a2a2a, Math.sin(a) * 0.35, 0.75, Math.cos(a) * 0.35, cam); l.rotation.z = Math.sin(a) * 0.2; l.rotation.x = -Math.cos(a) * 0.2; }); box(0.7, 0.6, 1.2, 0x3a3a3a, 0, 1.75, 0, cam); cyl(0.2, 0.4, 0x1a1a1a, 0, 1.75, -0.75, cam).rotation.x = Math.PI / 2;
    const hm = signMesh(['CAMERA TWO', 'HI MOM'], 1.0, 0.45, { bg: '#fff', fg: '#c01010' }); hm.position.set(0, 2.4, 0.2); cam.add(hm); K.solid(-3, 2.2, 1.2, 1.4);
    box(1.6, 1.2, 0.2, 0x1a1a1a, 3, 1.8, 2.2, g); cyl(0.06, 1.2, 0x2a2a2a, 3, 0.6, 2.2, g); const tp = signMesh(['NIGEL: SAY "GOOD EVENING"', 'HAL: SAY IT BETTER'], 1.45, 1.0, { bg: '#000', fg: '#9fd8ff', border: false, size: 22 }); tp.position.set(3, 1.8, 2.09); tp.rotation.y = Math.PI; g.add(tp); K.solid(3, 2.2, 1.7, 0.6);
    // studio lights
    [-6, 6].forEach(x => { cyl(0.05, 3.2, 0x2a2a2a, x, 1.6, 1.4, g); const lh = K.glow(0.9, 0.7, 0.5, 0xfff4c0, x, 3.3, 1.4, 0.9); lh.rotation.x = 0.5; K.solid(x, 1.4, 0.6, 0.6); });
    K.spot(0, -0.6, 'TALK: HAL & NIGEL', () => talk(pick([
      [['hal', 'Good evening. I\'m Hal.'], [NIGEL7, 'And I\'m also here.'], ['hal', 'Tonight: the Dome. Is it temporary? Mayor Glenn says yes. Pending him.'], [NIGEL7, 'In weather: dome-shaped. Again.']],
      [[NIGEL7, 'Hal, there\'s a person in the studio.'], ['hal', 'Everyone is a person in the studio, Nigel. That\'s what a studio is.'], [NIGEL7, 'Should we interview them?'], ['hal', 'We should interview them about whether they\'re the one blowing up cars on the bypass. Are you?'], ['you', '(You say nothing. The ON AIR light says everything.)']],
      [['hal', 'Breaking news: Vern has given the weather two stars.'], [NIGEL7, '"Too much of it," he said.'], ['hal', 'Back to you, Nigel.'], [NIGEL7, 'I\'m right here, Hal.']],
    ])));
    K.spot(-3, 3.8, 'LOOK: CAMERA TWO', () => talk([['you', 'Camera Two. A strip of tape on the side says HI MOM. The tape is older than Channel Six.'], [NIGEL7, 'Camera Two is my favorite camera. Camera One knows what it did.']]));
    K.spot(3, 3.8, 'READ: THE TELEPROMPTER', () => { const b = BOOM_NEWS && BOOM_NEWS.length ? pick(BOOM_NEWS) : 'News at whenever.'; talk([['you', 'The teleprompter scrolls tonight\'s top story:'], ['hal', b]]); });
  },
  house(g, R, K, W, D) {
    // couch, coffee table + laptop
    box(4.4, 0.7, 1.4, 0x30a898, -3, 0.35, -4.4, g); box(4.4, 1.3, 0.4, 0x2a8a7c, -3, 0.95, -5.0, g); [-1, 1].forEach(s => box(0.4, 1.0, 1.4, 0x2a8a7c, -3 + s * 2.2, 0.6, -4.4, g)); K.solid(-3, -4.6, 4.8, 1.8);
    box(2.6, 0.5, 1.2, 0x8a5a30, -3, 0.25, -2.4, g); K.solid(-3, -2.4, 2.7, 1.3); box(0.9, 0.05, 0.6, 0x2a2a2a, -3.4, 0.53, -2.4, g); const lp = new THREE.Group(); lp.position.set(-3.4, 0.55, -2.68); g.add(lp); box(0.9, 0.6, 0.04, 0x2a2a2a, 0, 0.3, 0, lp); lp.rotation.x = -0.2;
    const ls = signMesh(['PUSHING TO MAIN...'], 0.8, 0.5, { bg: '#0a2a1a', fg: '#7dff8a', border: false, size: 18 }); ls.position.set(0, 0.3, 0.03); lp.add(ls);
    box(0.7, 0.3, 0.5, 0x9070d0, -2.2, 0.66, -2.4, g); const hb = signMesh(['HOUSE BOOK'], 0.6, 0.2, { bg: '#9070d0', fg: '#fff', border: false }); hb.rotation.x = -Math.PI / 2; hb.position.set(-2.2, 0.82, -2.4); g.add(hb);
    // Louie's corner: bed, pâté bowl, the dog
    const bed = cyl(0.9, 0.3, 0xe86a5a, 4.4, 0.15, -4.2, g); cyl(0.7, 0.32, 0xfff0d8, 4.4, 0.18, -4.2, g); K.solid(4.4, -4.2, 1.8, 1.8);
    cyl(0.32, 0.16, 0xc0c0c0, 2.8, 0.08, -3.4, g); cyl(0.26, 0.17, 0xd8a070, 2.8, 0.1, -3.4, g); const pt = signMesh(['PÂTÉ'], 0.5, 0.16, { bg: '#fff', fg: '#c04020', border: false }); pt.position.set(2.8, 0.1, -3.07); g.add(pt);
    const lou = K.puppet('louie', 4.4, -4.0, Math.PI * 0.1); R.tick.push(dt => { lou.root.position.y = Math.abs(Math.sin(T * 6)) * 0.12; });
    // plant shelf (Erin's)
    box(6, 0.12, 0.8, 0x8a5a30, 3.6, 1.8, -D / 2 + 0.6, g); box(6, 0.12, 0.8, 0x8a5a30, 3.6, 3.0, -D / 2 + 0.6, g); for (let i = 0; i < 5; i++) { plant7(g, 1.2 + i * 1.2, -D / 2 + 0.6, 0.5); const p = new THREE.Group(); } for (let i = 0; i < 5; i++) { cyl(0.16, 0.25, 0xc06a3a, 1.2 + i * 1.2, 3.18, -D / 2 + 0.6, g); sph(0.24, 0x4aa040, 1.2 + i * 1.2, 3.45, -D / 2 + 0.6, g); }
    [[-7, 3.6], [7, 3.4], [-7, -0.5]].forEach(([x, z]) => { plant7(g, x, z, 1.2); K.solid(x, z, 1.2, 1.2); });
    K.wallSign(['NICE AND STEADY'], 3.4, 0.7, -3, 3.4, { bg: '#f8dcb0', fg: '#5a3a8a' });
    frame7(g, ['WILL + ERIN', '+ LOUIE'], 1.8, 1.0, -6.4, 2.8, -D / 2 + 0.2, '#30a898', '#fff');
    // rug + dining table
    box(5, 0.03, 3.4, 0x9070d0, 2.2, 0.02, 1.8, g); box(2.4, 0.9, 1.4, 0x8a5a30, 2.2, 0.45, 1.8, g); K.solid(2.2, 1.8, 2.5, 1.5);
    K.pickup('selfie', -6.2, 1.4); K.pickup('rake', 6.6, 0.6);
    K.spot(3.4, -2.6, 'PET: LOUIE', () => { tone(880, 0.06, 'square', 0.07); tone(660, 0.08, 'square', 0.07, 0.08); rigAct(lou, 'laugh', 1); talk([['louie', pick(['IS IT PÂTÉ TIME?', 'BORK!', 'BORK BORK. (translation: it is pâté time)'])], ['you', pick(['Louie rolls over. Louie gets up. Louie looks at the bowl. Louie looks at you. The case has been made.', 'You give Louie a scratch. He leans into it with his whole body, like a dog leaning on a door.'])]]); });
    K.spot(-3.4, -1.2, 'LOOK: THE LAPTOP', () => talk([['you', 'Will\'s laptop. The terminal says "pushing to main..." and it has said that for a while.'], ['will', 'Who approved that PR? ...Oh. Me. I approved it. Ship it.']]));
    K.spot(-2.2, -1.2, 'READ: THE HOUSE BOOK', () => talk([['you', 'The House Book, in Erin\'s handwriting: "1. Water the beds. 2. Do NOT step on the beds. 3. Louie gets pâté at 5. Louie will say it\'s 5. It is not 5."'], ['erin', 'Nice and steady. Go water yourself.']]));
    K.spot(3.6, -D / 2 + 1.8, 'LOOK: THE PLANT SHELF', () => talk([['you', 'Ten plants, each with a tiny wooden label: GREG, ALSO GREG, MAUREEN, THE BIG ONE...'], ['erin', 'Don\'t touch Maureen. Maureen is going through something.']]));
  },
  flowpros(g, R, K, W, D) {
    // pipe racks
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const p = cyl(0.12, 5.6, pick([0xb87333, 0xc0c0c0, 0xe0e0e0, 0x3a3a3a]), -6.4, 0.6 + r * 0.7, -D / 2 + 0.6 + i * 0.28, g); p.rotation.z = Math.PI / 2; }
    [-9, -3.8].forEach(x => box(0.15, 3.2, 2.0, 0x2a2a2a, x, 1.6, -D / 2 + 1.3, g)); K.solid(-6.4, -D / 2 + 1.3, 5.8, 2.2);
    K.wallSign(['FLOW PROS', 'ALL GAS, BRO'], 4.2, 1.2, -6.4, 4.0, { bg: '#e88020', fg: '#1a1a1a' });
    // van bay
    const vn = new THREE.Group(); vn.position.set(3.6, 0, -3.6); g.add(vn); box(5.6, 2.4, 2.4, 0xf4f4f4, 0, 1.5, 0, vn); box(1.6, 1.6, 2.3, 0xf4f4f4, 3.4, 1.1, 0, vn); box(0.05, 0.8, 2.0, 0x9fd8ff, 4.22, 1.5, 0, vn); [-1.8, 2.8].forEach(x => [-1, 1].forEach(z => { const w = cyl(0.48, 0.34, 0x1a1a1a, x, 0.48, z * 1.2, vn); w.rotation.x = Math.PI / 2; }));
    const vs = signMesh(['FLOW PROS', 'WE FLOW. YOU GO.'], 3.4, 1.1, { bg: '#e88020', fg: '#fff' }); vs.position.set(0, 1.6, 1.22); vn.add(vs); K.solid(4.2, -3.6, 7.2, 2.6);
    box(8.6, 0.03, 3.4, 0xffd23a, 4, 0.02, -3.6, g); const pk = signMesh(['DEREK PARKED THIS IN ONE TRY'], 4, 0.4, { bg: '#1a1a1a', fg: '#ffd23a', size: 26 }); pk.rotation.x = -Math.PI / 2; pk.position.set(4, 0.05, -1.6); g.add(pk);
    // THE JAR
    box(1.4, 1.4, 0.8, 0x5a3a20, 8.4, 0.7, 2.6, g); const jar = cyl(0.3, 0.6, 0x9fd8ff, 8.4, 1.7, 2.6, g); cyl(0.32, 0.1, 0xc0c0c0, 8.4, 2.05, 2.6, g); for (let i = 0; i < 5; i++) cyl(0.1, 0.02, 0xffd23a, 8.4 + rand(-0.1, 0.1), 1.45 + i * 0.03, 2.6 + rand(-0.1, 0.1), g); K.solid(8.4, 2.6, 1.5, 0.9);
    K.sideSign(['RULE ONE:', 'DO NOT TOUCH', 'THE JAR'], 2.0, 1.2, 1, 2.6, 2.6, { bg: '#c01010', fg: '#fff' });
    // Derek's couch
    box(3.6, 0.6, 1.2, 0x4a5a3a, -5, 0.3, 3.6, g); box(3.6, 1.1, 0.35, 0x3a4a2a, -5, 0.85, 4.1, g); K.solid(-5, 3.8, 3.8, 1.6); K.puppet('derek', -5, 3.4, Math.PI);
    // jobs whiteboard
    box(4.2, 2.2, 0.08, 0xffffff, 0.2, 2.6, -D / 2 + 0.2, g); K.wallSign(['JOBS BOARD', '• Glenn: "the dome drain" (?)', '• Pappy: porch pipe, again', '• Hank: hydrant (DO NOT TELL HANK)', '• Vern: slushie line. still blue.'], 4.0, 2.0, 0.2, 2.6, { bg: '#fdfdfd', fg: '#1a3a8a', border: false, size: 22 }, -D / 2 + 0.26);
    // FLUSH-ALITY demo toilet
    const tl = new THREE.Group(); tl.position.set(-0.6, 0, 2.6); g.add(tl); cyl(0.38, 0.6, 0xffffff, 0, 0.3, 0, tl); cyl(0.42, 0.08, 0xf0f0f0, 0, 0.64, 0, tl); box(0.8, 0.8, 0.3, 0xffffff, 0, 0.9, -0.45, tl); box(0.9, 0.06, 0.4, 0xf0f0f0, 0, 1.32, -0.45, tl);
    const fl = signMesh(['FLUSH-ALITY', 'DEMO UNIT'], 1.3, 0.45, { bg: '#e88020', fg: '#fff' }); fl.position.set(0, 1.7, -0.45); tl.add(fl); K.solid(-0.6, 2.4, 1.0, 1.2);
    K.puppet('marcus', 3.4, 1.4, Math.PI);
    K.pickup('wrench', 6.6, 0.0); K.pickup('jet', 0.8, -0.6);
    K.spot(3.4, 2.8, 'TALK: MARCUS', () => talk([['marcus', pick(['All gas, bro.', 'Welcome to Flow Pros. We flow. You go. That\'s the slogan. Derek wrote it in one try.', 'That\'s reportable, bro. I don\'t know what you did yet. It\'s reportable.'])], ['marcus', pick(['Wrench is on the stand. Lefty loosey. Two good swings and a car blows a gasket. Don\'t tell anyone I said that.', 'Hydro jet tops off at hydrants. Every hydrant. Do NOT tell Hank about the hydrants.', 'Rule one: do not touch the jar. Rule two: see rule one.'])]]));
    K.spot(7.2, 2.6, 'TOUCH: THE JAR', () => { S.jar7 = (S.jar7 || 0) + 1; say('marcus', S.jar7 > 2 ? 'BRO. Rule ONE. That\'s three times. That\'s REPORTABLE.' : 'Rule one, bro. Do not touch the jar.', 2.2); tone(200, 0.2, 'sawtooth', 0.08); if (S.jar7 === 3) { addCoins(1); toast('THE JAR GAVE YOU $1. MARCUS SAW.', 1.8); } });
    K.spot(-5, 2.2, 'TALK: DEREK', () => talk([['derek', pick(['Parked it in one try.', 'You see the van? One try. I didn\'t even look. I looked a little.', 'Marcus says I talk about the parking too much. I parked it in one try, so.'])]]));
    K.spot(-0.6, 3.9, 'USE: FLUSH-ALITY DEMO', () => { noise(0.9, 0.35, 700); tone(120, 0.8, 'sine', 0.12); word7(R.cx - 0.6, 2.4, R.cz + 2.6, 'FLUSH-ALITY!', '#9fd8ff', 3.6); if (!S.flush7) { S.flush7 = 1; addCoins(8); } say('marcus', 'Hear that? That\'s FLUSH-ALITY. That\'s a premium flush, bro.', 2); });
    K.spot(0.2, -D / 2 + 1.6, 'READ: JOBS BOARD', () => talk([['you', 'JOBS BOARD: Glenn wants "the dome drain" looked at. Pappy\'s porch pipe, again. A hydrant job that says DO NOT TELL HANK in three colors.'], ['marcus', 'The Hank job is the best job. Hank can never know.']]));
  },
  bottie(g, R, K, W, D) {
    // server racks with blinking LEDs
    for (let r = 0; r < 4; r++) { const x = -6.4 + r * 1.5; box(1.2, 3.4, 1.0, 0x18181c, x, 1.7, -D / 2 + 0.8, g); for (let i = 0; i < 10; i++) { const l = K.glow(0.12, 0.08, 0.04, pick([0x40ff80, 0x40a0ff, 0xff4060]), x - 0.35 + (i % 4) * 0.22, 0.6 + i * 0.28, -D / 2 + 1.32, 1); R.tick.push(() => l.visible = Math.sin(T * (3 + i) + r * 2) > 0); } }
    K.solid(-4.15, -D / 2 + 0.8, 6.0, 1.1);
    // neon + gold mic
    const ne = K.wallSign(["CLANKIN' IN THE CLOUD"], 5.4, 0.9, 3.4, 3.6, { bg: '#0a0a1a', fg: '#ff40c0' }); R.tick.push(() => ne.material.color.setScalar((T * 3 | 0) % 7 === 0 ? 0.5 : 1));
    cyl(0.04, 1.6, 0x2a2a2a, 1.2, 0.8, 0.6, g); cyl(0.3, 0.06, 0x2a2a2a, 1.2, 0.03, 0.6, g); const mic = sph(0.18, 0xffc020, 1.2, 1.75, 0.6, g, { emissive: 0xa07010, emissiveIntensity: 0.4 }); mic.scale.set(1, 1.3, 1); K.solid(1.2, 0.6, 0.6, 0.6);
    // ERROR screen, mixing desk, platinum record
    box(2.6, 1.6, 0.1, 0x1a1a1a, 5.4, 2.0, -D / 2 + 0.22, g); const er = signMesh(['ERROR 404:', 'DIGNITY'], 2.4, 1.4, { bg: '#100010', fg: '#ff4060', border: false }); er.position.set(5.4, 2.0, -D / 2 + 0.3); g.add(er); R.tick.push(() => er.visible = (T * 1.5 | 0) % 4 !== 0);
    box(3.4, 1.0, 1.4, 0x2a2a3a, 4.8, 0.5, -1.0, g); for (let i = 0; i < 12; i++) { const k = box(0.1, 0.12, 0.1, pick([0xffd23a, 0x40a0ff, 0xff40c0]), 3.4 + (i % 6) * 0.5, 1.06, -1.3 + (i / 6 | 0) * 0.5, g); R.tick.push(() => k.position.y = (k.userData.y24 ?? 1.06) + Math.max(0, Math.sin(T * 6 + i)) * 0.06); } K.solid(4.8, -1.0, 3.5, 1.5);
    frame7(g, ['PLATINUM', '(TIN FOIL)'], 1.4, 1.4, -1.2, 3.2, -D / 2 + 0.2, '#e0e0e8', '#40a0ff');
    K.puppet('bottie', 4.8, -2.6, 0);
    K.spot(1.2, 1.9, 'USE: THE GOLD MIC', () => { const notes = [523, 659, 784, 1046, 784, 659]; notes.forEach((f, i) => tone(f, 0.12, 'square', 0.06, i * 0.12)); noise(0.1, 0.2, 4000); talk([['bottie', pick(['Beep boop, that\'s a verse. Clankin\' in the Cloud!', 'Sixteen bars. All of them are errors. All of them are fire.', 'Drop the beat. No, physically. I dropped it. It\'s under the desk.'])]]); if (!S.mic7) { S.mic7 = 1; addCoins(10); toast('FEATURED ON A BOTTIE TRACK +$10', 1.6); } });
    K.spot(4.8, 0.6, 'TALK: LIL BOTTIE', () => talk([['bottie', pick(['ERROR 404: DIGNITY. Don\'t need it. Got a server rack.', 'Welcome to the studio. The studio is also my body. Don\'t touch the red light. That\'s my feelings.', 'Zeke says I\'m a power user. I say I\'m a power rapper. We\'re both right.'])]]));
    K.spot(5.4, -D / 2 + 1.6, 'LOOK: ERROR SCREEN', () => talk([['you', 'A screen flashes ERROR 404: DIGNITY in red. Below it, smaller: "and that\'s okay."']]));
  },
};
function slot7() {
  if (S.coins < 10) { say('brick', 'Ten bucks, bro. The house doesn\'t do credit. The house IS credit.', 2); return; }
  S.coins -= 10; const sym = ['🪠', '🥒', '🥤', '🔧', '⭐']; const a = pick(sym), b = Math.random() < 0.35 ? a : pick(sym), c = Math.random() < 0.3 ? b : pick(sym);
  [400, 500, 600].forEach((f, i) => tone(f, 0.08, 'square', 0.06, i * 0.15));
  let win = 0, msg = '';
  if (a === b && b === c) { win = a === '⭐' ? 100 : 40; msg = 'JACKPOT! ' + a + a + a + ' +$' + win + '. Brick looks hurt.'; }
  else if (a === b || b === c || a === c) { win = 10; msg = a + ' ' + b + ' ' + c + '. A TIE. Tie goes to... you, this once. +$10 back.'; }
  else msg = a + ' ' + b + ' ' + c + '. THE HOUSE WINS. The house is Brick.';
  if (win) { addCoins(win); SFX.win(); } else SFX.fail();
  save(); talk([['you', msg], ['brick', win >= 40 ? 'Rigged, bro. In your favor. Which is MY rigging. I rigged it wrong.' : win ? 'A tie goes to the house. Usually. Don\'t get used to it.' : 'Tie goes to the house. So does everything else.']]);
}
// ---------- door mats outside ----------
function buildMats7() {
  for (const key of ROOM7_KEYS) {
    const L = LANDMARKS[key]; if (!L) continue;
    const dx = L.door.x - L.x, dz = L.door.z - L.z, dd = Math.hypot(dx, dz) || 1, nx = dx / dd, nz = dz / dd;
    const mx = L.door.x + nx * 1.6, mz = L.door.z + nz * 1.6, yaw = Math.atan2(nx, nz);
    const g = new THREE.Group(); g.position.set(mx, 0, mz); g.rotation.y = yaw; MAT7_ROOT.add(g);
    box(2.8, 0.06, 1.6, 0xffd23a, 0, 0.04, 0, g); box(2.4, 0.07, 1.2, 0x1a1420, 0, 0.05, 0, g);
    const w = signMesh(['WALK IN'], 2.2, 0.8, { bg: '#1a1420', fg: '#ffd23a', border: false }); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.1, 0); g.add(w);
    cyl(0.06, 2.0, 0x3a3a3a, 1.8, 1.0, 0, g); const op = signMesh(['OPEN'], 1.0, 0.45, { bg: '#c01010', fg: '#fff' }); op.position.set(1.8, 2.2, 0); g.add(op);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.7, 28), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    addOutlines(g, true);
    IN7.mats.push({ key, x: mx, z: mz, nx, nz, ring, op });
  }
}
// ---------- enter / exit ----------
function fade7() { const f = $('fade7'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; })); }
function enterRoom7(key) {
  if (MS) { toast('Finish the job first.', 1.4); say(LV().star, 'Not now. There\'s a job on.', 1.6); return; }
  if (HR.chase) { toast('Todd is right behind you.', 1.4); return; }
  const R = buildRoom7(key), mat = IN7.mats.find(m => m.key === key);
  IN7.from = mat; IN7.room = R; IN7.key = key; fade7(); SFX.door();
  P.x = R.cx; P.z = R.cz + R.D / 2 - 1.6; P.y = 0; P.vy = 0; P.yaw = Math.PI;
  IN7.camX = P.x; IN7.camY = 9; IN7.camZ = R.cz + R.D / 2 + 7;
  IN7.fogN = scene.fog.near; IN7.fogF = scene.fog.far; IN7.ambT = 3;
  applyTime(S.time);
  S.rooms7 = S.rooms7 || []; if (!S.rooms7.includes(key)) { S.rooms7.push(key); addCoins(5); toast('NEW PLACE: ' + R.def.name.toUpperCase() + '\n(' + S.rooms7.length + '/' + ROOM7_KEYS.length + ' found) +$5', 2.2); save(); }
  else toast(R.def.name.toUpperCase(), 1.2);
  const ma = $('mapwrap'); if (ma) ma.classList.add('hide');
}
function exitRoom7() {
  const R = IN7.room; if (!R) return; const m = IN7.from;
  IN7.room = null; IN7.key = null; fade7(); SFX.door();
  scene.fog.near = IN7.fogN; scene.fog.far = IN7.fogF;
  if (m) { P.x = m.x + m.nx * 2.9; P.z = m.z + m.nz * 2.9; P.yaw = Math.atan2(m.nx, m.nz); camState.base = P.yaw; camState.drag = 0; camState.x = P.x - m.nx * 7; camState.z = P.z - m.nz * 7; }
  P.y = 0; P.vy = 0; applyTime(S.time);
  const ma = $('mapwrap'); if (ma) ma.classList.remove('hide');
}
// ---------- hooks ----------
const _ia7 = interactables;
interactables = function () {
  if (IN7.room) { const R = IN7.room; return R.spots.map(s => ({ x: R.cx + s.lx, z: R.cz + s.lz, r: s.r, label: s.label, go: s.go })).concat([{ x: R.cx, z: R.cz + R.D / 2 - 0.6, r: 1.5, label: 'GO OUTSIDE', go: exitRoom7 }]); }
  const L = _ia7(); if (P.onFoot) for (const m of IN7.mats) L.push({ x: m.x, z: m.z, r: 2.4, label: 'GO INSIDE: ' + ROOMS7[m.key].name.replace(' (inside)', '').toUpperCase(), go: () => enterRoom7(m.key) });
  return L;
};
// rooms sit outside the map's walls, so the outdoor collision (map edge, domes) must skip them
const _cs7 = collideStatic;
collideStatic = function (o, r, v) { if (o.x > 1000 && o.z > 1000) return 0; return _cs7(o, r, v); };
const _uf7i = updateFoot;
updateFoot = function (dt, t) {
  const R = IN7.room; if (R) { camState.yaw = Math.PI; }
  _uf7i(dt, t);
  if (!R) return;
  // stay inside the room, slide off furniture
  const lx = P.x - R.cx, lz = P.z - R.cz, hw = R.W / 2 - 0.65, hd = R.D / 2 - 0.65;
  let x = clamp(lx, -hw, hw), z = clamp(lz, -hd, Math.abs(lx) < 1.3 ? R.D / 2 + 0.6 : hd);
  for (const [x0, x1, z0, z1] of R.solids) { const r = 0.45; if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) { const dl = x - (x0 - r), dr = (x1 + r) - x, dn = z - (z0 - r), ds = (z1 + r) - z, m = Math.min(dl, dr, dn, ds); if (m === dl) x = x0 - r; else if (m === dr) x = x1 + r; else if (m === dn) z = z0 - r; else z = z1 + r; } }
  P.x = R.cx + x; P.z = R.cz + z; P.rig.root.position.set(P.x, P.y, P.z);
  if (z > R.D / 2 + 0.3) exitRoom7();
};
const _uc7 = updateCamera;
updateCamera = function (dt) {
  _uc7(dt);
  const R = IN7.room; if (!R || !P.onFoot) return;
  camState.base = Math.PI; camState.drag = 0; camState.yaw = Math.PI;
  const far = [1, 1.25, 0.8][camState.mode];
  const tx = lerp(R.cx, P.x, 0.55), tz = R.cz + R.D / 2 + 5.5 * far + (P.z - R.cz) * 0.35, ty = 8.2 * far;
  const k = Math.min(1, dt * 5); IN7.camX = lerp(IN7.camX, tx, k); IN7.camY = lerp(IN7.camY, ty, k); IN7.camZ = lerp(IN7.camZ, tz, k);
  camera.position.set(IN7.camX + (shakeA ? rand(-1, 1) * shakeA : 0), IN7.camY, IN7.camZ);
  camera.lookAt(lerp(R.cx, P.x, 0.75), 1.0, P.z - 2.2);
  sun.position.set(R.cx + 10, 40, R.cz + 18); sun.target.position.set(R.cx, 0, R.cz);
};
const _at7 = applyTime;
applyTime = function (h) {
  _at7(h); const R = IN7.room; if (!R) return;
  tmpC.setHex(R.def.bg); scene.background = tmpC.clone(); scene.fog.color.copy(tmpC); scene.fog.near = 40; scene.fog.far = 90;
  sun.intensity = 1.25; sun.color.setHSL(0.11, 0.5, 0.92); hemi.intensity = 0.95;
};
const _hud7 = updateHUD;
updateHUD = function (dt) { _hud7(dt); if (IN7.room) { const w = $('where'); if (w) w.textContent = IN7.room.def.name; } };
// per-frame: puppets idle and face you, room animations, keeper chatter, mats pulse
const _uhr7i = updateHR;
updateHR = function (dt) {
  _uhr7i(dt);
  if (!IN7.built) { IN7.built = true; buildMats7(); }
  for (const m of IN7.mats) { m.ring.material.opacity = 0.3 + Math.abs(Math.sin(T * 2.5)) * 0.4; }
  const R = IN7.room; if (!R) return;
  if (!P.onFoot) { exitRoom7(); return; }
  for (const f of R.tick) f(dt);
  for (const rg of R.rings) rg.material.opacity = 0.25 + Math.abs(Math.sin(T * 3)) * 0.35;
  for (const p of R.puppets) { const wx = R.cx + p.x, wz = R.cz + p.z, d2 = dist2(wx, wz, P.x, P.z); if (d2 < 49) p.r.root.rotation.y = lerpAng(p.r.root.rotation.y, Math.atan2(P.x - wx, P.z - wz), dt * 4); animRig(p.r, dt, 0, T); }
  IN7.ambT -= dt;
  if (IN7.ambT <= 0 && mode === 'play') { IN7.ambT = rand(9, 14); const k = R.def.keeper, pp = k && R.puppets.find(p => p.id === k); if (pp && R.def.amb.length && dist2(R.cx + pp.x, R.cz + pp.z, P.x, P.z) < 64) { say(k, pick(R.def.amb), 2.6); rigAct(pp.r, 'talk', 1.5); } }
};
(function () { const st = document.createElement('style'); st.textContent = '#fade7{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:14}'; document.head.appendChild(st); const f = document.createElement('div'); f.id = 'fade7'; document.body.appendChild(f); })();
