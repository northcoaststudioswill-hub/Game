// ===== lore5.js (pass 5): domes on the minimap, lore vignettes, Easter eggs, side gigs (rampages and odd jobs) =====
// Same limits: cartoon violence only, jokes on the characters, nothing sexual, no slurs.
// ---- minimap: both domes ----
const _bmi5 = buildMapImage;
buildMapImage = function () {
  _bmi5(); const g = MAPIMG.getContext('2d');
  g.save(); g.fillStyle = 'rgba(255,214,102,0.13)'; g.strokeStyle = '#ffd866'; g.lineWidth = 3; g.beginPath(); g.ellipse(LD.x - MAP_X0, LD.z - MAP_Z0, LD.rx, LD.rz, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffd866'; LD_GATES.forEach(q => { g.fillRect(q.x - MAP_X0 - 5, q.z - MAP_Z0 - 5, 10, 10); });
  g.font = '900 14px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 3;
  [["GLENN'S DOME", DC.x, DC.z - DR + 18], ["KING BIBI'S DOME", LD.x, LD.z - LD.rz + 18]].forEach(([t, x, z]) => { g.strokeText(t, x - MAP_X0, z - MAP_Z0); g.fillText(t, x - MAP_X0, z - MAP_Z0); });
  g.restore();
};
// ---- tiny prop kit ----
function gooseMesh() { const g = new THREE.Group(); const b = sph(0.5, 0xf4f4f4, 0, 0.6, 0, g); b.scale.set(0.9, 0.7, 1.3); box(0.18, 0.7, 0.18, 0xf4f4f4, 0, 1.15, 0.45, g); box(0.22, 0.22, 0.3, 0xf4f4f4, 0, 1.5, 0.55, g); box(0.12, 0.08, 0.25, 0xf08a20, 0, 1.48, 0.8, g); box(0.06, 0.06, 0.02, 0x111111, 0.12, 1.55, 0.62, g); box(0.06, 0.06, 0.02, 0x111111, -0.12, 1.55, 0.62, g); [-0.15, 0.15].forEach(x => box(0.07, 0.35, 0.07, 0xf08a20, x, 0.18, 0, g)); addOutlines(g, false); return g; }
function standee(lines, col) { const g = new THREE.Group(); box(1.3, 2.4, 0.08, 0xc8a878, 0, 1.3, 0, g); box(0.9, 0.9, 0.1, 0xe8b890, 0, 2.1, 0.02, g); box(0.15, 0.15, 0.12, 0x111111, -0.2, 2.2, 0.04, g); box(0.15, 0.15, 0.12, 0x111111, 0.2, 2.2, 0.04, g); box(0.5, 0.1, 0.12, 0x5a2020, 0, 1.85, 0.04, g); const s = signMesh(lines, 1.2, 0.7, { bg: col, fg: '#fff' }); s.position.set(0, 1.1, 0.06); g.add(s); return g; }
function eggSign(lines, bg, fg, x, z, ry, h = 1.6, w = 2.4) { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry || 0; cyl(0.08, h, 0x6a4a2a, 0, h / 2, 0, q); const s = signMesh(lines, w, 0.9, { bg, fg }); s.position.set(0, h + 0.3, 0.05); q.add(s); world.add(q); return q; }
// ---- lore vignettes: people doing lore things in both domes and the countryside ----
const VIG = [];
const VIG_DEFS = [
  { at: 'townhall', off: [10, 4], n: 3, act: 'angry', sign: ['THE GOOSE PROBLEM', 'IS REAL'], lines: ['Mayor Glenn! The goose took my sandwich AGAIN!', "Temporarily my BUTT, Glenn!", "That goose has a lawyer now!"] },
  { at: 'gas', off: [-9, 3], n: 2, act: 'shrug', prop: 'hubcap', lines: ['The bathroom key is on a hubcap. The hubcap is on fire.', 'I just want to pee, man.'] },
  { at: 'ch6', off: [9, 4], n: 2, act: 'wave', lines: ['HI MOM! Am I on Camera Two?', 'Nigel! NIGEL! Read my sign!'], sign: ['HI MOM', 'CAMERA TWO'] },
  { at: 'brick', off: [9, 3], n: 3, act: 'point', lines: ["Half off? It's half EATEN, Brick!", 'Half up front, half when the milk turns.'] },
  { at: 'data', off: [10, 4], n: 2, act: 'facepalm', prop: 'bucket', lines: ['We are putting the lake back. One bucket at a time.', "Linda's gonna be SO mad."] },
  { at: 'mort', off: [9, -3], n: 2, act: 'point', lines: ["That tomato blinked at me.", "Mort says it's 'organic.' Organic WHAT, Mort?"] },
  { at: 'garage', off: [10, 3], n: 2, act: 'laugh', lines: ['Zeke fixed my car! Now it only turns left.', 'Works on his machine. Not on my machine.'] },
  { at: 'sunkeep', off: [-10, 4], n: 3, act: 'cheer', prop: 'lantern', lines: ['Relight Night, baby!', 'Do NOT lick the lantern, Derek.', 'I licked it. Worth it.'] },
  { at: 'flowpros', off: [-10, 4], n: 2, act: 'stretch', prop: 'plunger', lines: ["Plunger drills. Twice a day. Marcus's orders.", "If it's brown, we're around. Unfortunately."] },
  { at: 'bottie', off: [10, 4], n: 3, act: 'dance', lines: ['CLANK! CLANK! CLANK!', "Lil Bottie signed my forehead. With a soldering iron.", "Clankin' in the Cloud is a whole MOOD."] },
  { at: 'seep', off: [10, -2], n: 3, act: 'talk', prop: 'phone', lines: ["I've been scrolling The Feed for nine hours. My eyes are square.", 'Like and subscribe. The Feed said so.', "The Seep smells normal. Normal for the Seep."] },
  { at: 'house', off: [-10, 5], n: 2, act: 'laugh', lines: ['Louie dug up my petunias. Again. Good boy though.', 'Is Will filming? He is ALWAYS filming.'] },
  { at: 'hank', off: [-9, 6], n: 2, act: 'shrug', lines: ['Hank said stay on the dirt. I did not stay on the dirt.', 'There is a boulder in my living room. Hank says it was there first.'] },
  { pos: [-60, 214], n: 1, act: 'wave', sign: ['DOME OR BUST'], lines: ["Either dome. I'm not picky. I'm just sunburnt."] },
  { pos: [100, 262], n: 3, act: 'point', prop: 'net', lines: ['SPROUT LOOSE! It ate my SOCKS!', 'Sprouts eat socks. Close the gate, Kevin!', 'My good socks! The argyle ones!'] },
  { pos: [252, 205], n: 2, act: 'point', prop: 'phone', lines: ['Iron Dome ruins. Very temporary. Five stars.', 'Get one of me pretending to hold it up.'] },
  { pos: [28, 236], n: 1, act: 'facepalm', prop: 'rod', lines: ['Caught a boot again. Third boot. I now own a family of boots.'] },
  { pos: [12, 34], n: 2, act: 'angry', lines: ['Between the domes is the cheapest rent in the valley.', 'Byron has been yelling for nine hours. I can hear him in my teeth.'] },
];
function vigProp(r, kind) {
  const a = r.armR; if (!a) return;
  if (kind === 'hubcap') { const m = cyl(0.3, 0.06, 0xbbbbbb, 0, -0.85, 0.2, a); m.rotation.x = Math.PI / 2; }
  else if (kind === 'bucket') cyl(0.22, 0.35, 0x3a7ad8, 0, -0.95, 0.15, a);
  else if (kind === 'lantern') { box(0.25, 0.32, 0.25, 0xffd040, 0, -0.95, 0.15, a, { emissive: 0xffa020, emissiveIntensity: 0.8 }); }
  else if (kind === 'plunger') { cyl(0.04, 0.9, 0x8a5a2a, 0, -0.9, 0.15, a); cyl(0.2, 0.2, 0xc02020, 0, -1.35, 0.15, a); }
  else if (kind === 'phone') box(0.18, 0.3, 0.04, 0x111111, 0, -0.75, 0.25, a);
  else if (kind === 'net') { cyl(0.04, 1.2, 0x8a5a2a, 0, -1, 0.2, a); sph(0.25, 0xdddddd, 0, -1.6, 0.2, a); }
  else if (kind === 'rod') { const m = cyl(0.03, 2.2, 0x3a3a3a, 0, -0.6, 0.6, a); m.rotation.x = 0.9; }
}
function buildVignettes() {
  const few = typeof IS_TOUCH !== 'undefined' && IS_TOUCH;
  for (const d of VIG_DEFS) {
    let cx, cz; if (d.pos) { cx = d.pos[0]; cz = d.pos[1]; } else { const L = LANDMARKS[d.at]; if (!L) continue; const dx = L.door.x - L.x, dz = L.door.z - L.z, dd = Math.hypot(dx, dz) || 1, nx = dx / dd, nz = dz / dd; cx = L.door.x - nx * d.off[1] - nz * d.off[0]; cz = L.door.z - nz * d.off[1] + nx * d.off[0]; }
    const pt = c5Free([cx, cz], 1.8); const n = few ? Math.min(d.n, 2) : d.n; const v = { x: pt[0], z: pt[1], def: d, rigs: [], barkT: Math.random() * 6 };
    for (let i = 0; i < n; i++) { const P0 = PED_LOOKS[(VIG.length * 3 + i) % PED_LOOKS.length]; const r = makeRig(Object.assign({}, P0.look)); const a = i / n * Math.PI * 2; const rx = pt[0] + Math.cos(a) * (n > 1 ? 1.3 : 0), rz = pt[1] + Math.sin(a) * (n > 1 ? 1.3 : 0); r.root.position.set(rx, 0, rz); r.root.rotation.y = n > 1 ? Math.atan2(pt[0] - rx, pt[1] - rz) : 0; world.add(r.root); if (d.prop && i === 0) vigProp(r, d.prop); v.rigs.push({ r, x: rx, z: rz, name: P0.name, fly: null, home: [rx, rz] }); }
    if (d.sign) { const s = eggSign(d.sign, '#fff', '#c02020', pt[0] + 1.6, pt[1] + 0.6, 0, 1.2, 2); v.sign = s; }
    VIG.push(v);
  }
}
function tickVignettes(dt) {
  const cx = camera.position.x, cz = camera.position.z, px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, sp = P.onFoot ? 0 : Math.hypot(car.vx, car.vz);
  for (const v of VIG) {
    if (Math.abs(v.x - cx) > 90 || Math.abs(v.z - cz) > 90) continue;
    const near = Math.hypot(px - v.x, pz - v.z); v.barkT -= dt;
    if (near < 14 && v.barkT <= 0 && mode === 'play') { v.barkT = 14; const k = v.rigs[(Math.random() * v.rigs.length) | 0]; if (k && !k.fly) floatLine(k.name, pick(v.def.lines)); }
    for (const k of v.rigs) {
      if (k.fly) { k.fly.t -= dt; k.fly.vy -= 22 * dt; k.x += k.fly.vx * dt; k.z += k.fly.vz * dt; k.y = Math.max(0, (k.y || 0) + k.fly.vy * dt); k.r.root.rotation.x = Math.min(Math.PI / 2, k.r.root.rotation.x + dt * 6); k.r.root.position.set(k.x, k.y, k.z);
        if (k.fly.t <= 0) { k.fly = null; k.y = 0; k.x = k.home[0]; k.z = k.home[1]; k.r.root.rotation.x = 0; k.r.root.position.set(k.x, 0, k.z); rigAct(k.r, 'angry', 1.6); floatLine(k.name, pick(PED_INSULTS)); } continue; }
      if (!k.r.act) rigAct(k.r, v.def.act, 2 + Math.random() * 2);
      animRig(k.r, dt, 0, T);
      const d = Math.hypot(px - k.x, pz - k.z);
      const kick = P.onFoot && P.kickT > 0.25 && Math.hypot(P.x + Math.sin(P.yaw) * 1.5 - k.x, P.z + Math.cos(P.yaw) * 1.5 - k.z) < 1.6;
      if ((!P.onFoot && sp > 5 && d < 2) || kick) { const fx = kick ? Math.sin(P.yaw) * 7 : car.vx * 0.8, fz = kick ? Math.cos(P.yaw) * 7 : car.vz * 0.8; k.fly = { vx: fx, vz: fz, vy: 7, t: 3 }; SFX.bonk(); chaos(12); S.bonked++; shake(0.25); }
    }
  }
}
// ---- Easter eggs and environmental storytelling, every block ----
const EGGS5 = [];
function addEgg(x, z, name, lines, build) { const pt = c5Free([x, z], 1.6); const g = new THREE.Group(); g.position.set(pt[0], 0, pt[1]); world.add(g); build(g); addOutlines(g, true); EGGS5.push({ x: pt[0], z: pt[1], name, lines, i: EGGS5.length }); }
function buildEggs5() {
  const sgn = (g, l, bg, fg, y = 1.6, w = 2.2) => { const s = signMesh(l, w, 0.8, { bg, fg }); s.position.set(0, y, 0.06); g.add(s); cyl(0.07, y, 0x6a4a2a, 0, y / 2, -0.02, g); };
  // Mistake Bay
  addEgg(-150, 22, 'Lost goose poster', [['LOST GOOSE. ANSWERS TO "SIR". DO NOT APPROACH. HE WILL APPROACH YOU.']], g => sgn(g, ['LOST GOOSE', 'ANSWERS TO "SIR"'], '#fff', '#222'));
  addEgg(-122, -30, 'Goose chalk outline', [['A chalk outline of a goose. Someone drew a little crown on it. Mayor Glenn calls it "an isolated incident."']], g => { const m = new THREE.Mesh(new THREE.RingGeometry(1, 1.15, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; m.scale.set(1, 1.6, 1); g.add(m); });
  addEgg(-100, 30, 'The hubcap shrine', [['The Gas-N-Go bathroom key, chained to a hubcap, chained to a cinder block, chained to a second hubcap. Nobody has seen the bathroom since Day 3.']], g => { const m = cyl(0.45, 0.08, 0xcccccc, 0, 0.8, 0, g); m.rotation.x = Math.PI / 2; box(0.6, 0.5, 0.4, 0x888888, 0, 0.25, 0, g); });
  addEgg(-226, -22, 'Department of Explaining', [['A basement window with nine screens glowing. A binder labeled EXPLAINING. 400 unread replies. A sticky note: "EVERY TOWN HAS THE RIGHT TO A LID."']], g => { box(1.6, 0.6, 0.1, 0x111111, 0, 0.35, 0, g); for (let i = 0; i < 3; i++) box(0.4, 0.3, 0.05, 0x40c0ff, -0.5 + i * 0.5, 0.38, 0.06, g, { emissive: 0x2080c0, emissiveIntensity: 1 }); });
  addEgg(-118, 112, "Brick's dumpster", [['A dumpster labeled HALF OFF. A raccoon inside is wearing a Brick\'s Market apron. He works here now.']], g => { box(2.4, 1.4, 1.4, 0x2a6a3a, 0, 0.7, 0, g); sgn(g, ['HALF OFF'], '#20a0a8', '#fff', 1.8, 1.4); });
  addEgg(-205, 112, 'Giant tomato crater', [["A crater. Something round and red rolled out of Mort's Garden last night. Mort: 'It's fine. It's organic. Stop asking.'"]], g => { const m = new THREE.Mesh(new THREE.RingGeometry(1.2, 2.2, 16), new THREE.MeshBasicMaterial({ color: 0x5a3a20 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); });
  addEgg(-205, -110, 'Camera Two', [["A lonely camera on a tripod labeled CAMERA TWO. It's pointed at a wall. Hal says it's 'for b-roll.' It's been running since 2019."]], g => { cyl(0.05, 1.4, 0x222222, 0, 0.7, 0, g); box(0.5, 0.35, 0.7, 0x333333, 0, 1.55, 0, g); sph(0.12, 0xff2020, 0.18, 1.7, 0.36, g, { emissive: 0xff0000, emissiveIntensity: 1 }); });
  addEgg(-284, 20, "Diane's recycling", [['A recycling bin overflowing with cans. A note taped on: "TRISH. IT IS YOUR WEEK. — D." Under it, in different pen: "it is not."']], g => { box(1, 1, 1, 0x2a6ad8, 0, 0.5, 0, g); for (let i = 0; i < 6; i++) cyl(0.08, 0.22, [0xd84878, 0xc0c0c8][i % 2], -0.3 + (i % 3) * 0.3, 1.1, -0.2 + (i > 2 ? 0.3 : 0), g); });
  addEgg(-95, -100, 'Lake level marker', [["A water gauge reading 'LAKE (FORMERLY)'. Someone has added a sad face. The Data Center hums louder when you read it."]], g => { box(0.2, 2.6, 0.2, 0xffffff, 0, 1.3, 0, g); for (let i = 0; i < 5; i++) box(0.4, 0.06, 0.22, 0x2a6ad8, 0.15, 0.4 + i * 0.5, 0, g); });
  addEgg(-10, 14, 'Dome patch', [['A crack in the Dome wall patched with duct tape and a sign: TEMPORARY. The tape is from Day 1.']], g => sgn(g, ['TEMPORARY', '(DO NOT LEAN)'], '#ffd866', '#222', 1.2, 1.8));
  // Pocket Lantern
  addEgg(124, 40, "Louie's holes", [["Six holes in the yard, each with a bone, a sock and one of Will's charging cables. Louie is building something."]], g => { for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.45, 10), new THREE.MeshBasicMaterial({ color: 0x4a3018 })); m.rotation.x = -Math.PI / 2; m.position.set(-1.5 + i, 0.04, (i % 2) * 0.8); g.add(m); } box(0.5, 0.12, 0.12, 0xf4f0e0, 0.2, 0.1, 0.3, g); });
  addEgg(228, 52, 'Flow Pros van', [["The Flow Pros van, a plunger glued to the roof 'for brand awareness.' The bumper sticker says: MY OTHER VAN IS ALSO CLOGGED."]], g => { box(4, 2, 2, 0xe88020, 0, 1.2, 0, g); cyl(0.05, 0.8, 0x8a5a2a, 0, 2.6, 0, g); cyl(0.3, 0.3, 0xc02020, 0, 2.3, 0, g); [[-1.3, 1], [1.3, 1], [-1.3, -1], [1.3, -1]].forEach(([x, z]) => { const w = cyl(0.4, 0.3, 0x111111, x, 0.4, z, g); w.rotation.x = Math.PI / 2; }); });
  addEgg(232, -60, 'CLANK graffiti', [["Spray paint: CLANK CLANK CLANK. Below it, smaller: 'context window full.' Below that, smaller: 'clank.'"]], g => sgn(g, ['CLANK CLANK', 'CLANK'], '#101830', '#40a0ff', 1.4, 2.4));
  addEgg(140, -30, 'Lantern mailbox', [["A mailbox shaped like the Great Lantern. Inside: 41 letters to King Bibi, all returned 'I ALWAYS COME BACK (TO SENDER)'."]], g => { cyl(0.08, 1.1, 0x6a4a2a, 0, 0.55, 0, g); box(0.5, 0.6, 0.5, 0xffc040, 0, 1.3, 0, g, { emissive: 0xa06000, emissiveIntensity: 0.4 }); });
  addEgg(240, 140, 'The Feed graffiti', [["A giant pink eyeball painted on the drain wall. Underneath: 'THE FEED SEES YOU. YOU HAVE 3 NEW NOTIFICATIONS.' You check your pockets anyway."]], g => { sph(0.8, 0xff4fc8, 0, 1.4, 0, g); sph(0.35, 0xffffff, 0, 1.4, 0.55, g); sph(0.17, 0x111111, 0, 1.4, 0.82, g); });
  addEgg(196, -170, 'Warm rock plaque', [["A plaque: 'THE WARM ROCK. Big Merv sat here once. It has not cooled down since.' It is, in fact, still warm."]], g => sgn(g, ['THE WARM ROCK', 'STILL WARM'], '#c84838', '#fff', 1.2, 2));
  addEgg(130, 150, "Pappy's porch radio", [["An old radio stuck on one station: 'IN MY DAY' talk radio, hosted by Pappy, listened to by Pappy."]], g => { box(0.7, 0.5, 0.35, 0x8a5a3a, 0, 0.9, 0, g); box(1.2, 0.8, 0.8, 0x6a4a2a, 0, 0.4, 0, g); });
  addEgg(175, 190, "King Bibi's comeback map", [["A big map titled THE COMEBACK TOUR. Every town on it is circled. Including this one. Twice. Including the dome he's standing in."]], g => sgn(g, ['THE COMEBACK TOUR', 'STOP 1 OF 1 (AGAIN)'], '#22305a', '#f0c030', 1.6, 2.4));
  // countryside
  addEgg(-30, 230, "Volt was here", [["A scorched burnout loop on the road and a tag: VOLT WAS HERE. Underneath: TODD WAS ALSO HERE (LATER) (ON FOOT)."]], g => { const m = new THREE.Mesh(new THREE.RingGeometry(2, 2.6, 24), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; g.add(m); });
  addEgg(70, 228, "Todd's dome (pending)", [["A tiny glass dome over an anthill. Sign: TODD'S DOME (PENDING APPROVAL). The ants have elected a mayor. He seems temporary."]], g => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.4 })); g.add(m); sgn(g, ["TODD'S DOME", '(PENDING)'], '#3a5a2a', '#fff', 1, 1.4); });
  addEgg(150, 232, 'Sock pile', [["A pile of half-eaten socks the size of a car. A sign: SPROUTS EAT SOCKS. THIS IS WHY. Somewhere, a sprout burps."]], g => { for (let i = 0; i < 8; i++) box(0.5, 0.2, 0.9, [0xe05050, 0x40a0e0, 0xffffff, 0xf0c030][i % 4], rand(-0.8, 0.8), 0.1 + i * 0.12, rand(-0.6, 0.6), g); });
  addEgg(-150, 200, "Glenn's welcome sign", [["WELCOME TO MISTAKE BAY. POPULATION: SOME. MAYOR: GLENN (TEMPORARILY, SINCE FOREVER)."]], g => sgn(g, ['WELCOME TO MISTAKE BAY', 'POP: SOME • MAYOR: TEMPORARY'], '#cbb4ec', '#222', 1.8, 3));
  addEgg(4, -60, "Byron's empty energy drinks", [["A mountain of empty energy drink cans behind Byron's table. Hour 40. No edits. No bathroom breaks. Do not look in the bottles."]], g => { for (let i = 0; i < 10; i++) cyl(0.1, 0.25, [0x30e040, 0xf0c030][i % 2], rand(-0.6, 0.6), 0.12 + (i > 5 ? 0.25 : 0), rand(-0.5, 0.5), g); });
  addEgg(300, 40, "Hank's boulder collection", [["Three boulders with name tags: GERALD, GERALD II, and 'NOT GERALD'. Hank says they were all here first."]], g => { [-1.4, 0, 1.4].forEach((x, i) => sph(0.6 + i * 0.1, 0x8a8478, x, 0.5, 0, g)); });
}
const _ia6 = interactables;
interactables = function () {
  const L = _ia6(); if (P.onFoot) for (const e of EGGS5) L.push({ x: e.x, z: e.z, r: 3, label: 'LOOK: ' + e.name, go: () => { talk(e.lines.map(l => [LV().star, l[0]])); S.eggs5 = S.eggs5 || []; if (!S.eggs5.includes(e.i)) { S.eggs5.push(e.i); addCoins(10); toast('EASTER EGG ' + S.eggs5.length + '/' + EGGS5.length, 1.4); save(); } } });
  if (!MS && !GIG.on) for (const b of GIG_BOARDS) L.push({ x: b.x, z: b.z, r: 4, label: 'SIDE GIG: ' + GIGS[b.k].title + (S.gigBest && S.gigBest[b.k] ? ' (BEST ' + S.gigBest[b.k] + ')' : ''), go: () => startGig(b.k) });
  return L;
};
// ---- side gigs: rampages and odd jobs from the lore ----
const GIG = { on: false };
const GIG_BOARDS = [];
const GIGS = {
  goose: { title: 'THE GOOSE PROBLEM (RAMPAGE)', giver: 'glenn', time: 60, need: 8, intro: [['glenn', 'The goose problem is temporary. Make it more temporary.'], ['glenn', 'Shoo twelve geese. Kick them, bump them, I do not want to know.']], win: [['glenn', 'Beautiful. I will be taking full credit in my next term.']] },
  kyron: { title: 'STALE & UNFIT STANDEES (RAMPAGE)', giver: 'byron', time: 110, need: 10, intro: [['byron', 'Kyron Strains put up cardboard of himself in MY towns. Stale. Unfit. Idiot.'], ['byron', 'Smash all ten. Hour forty starts NOW.']], win: [['byron', "Ratio'd. I'm FORTY FEET TALL."]] },
  repo: { title: 'REPO RUN', giver: 'bobby', time: 75, need: 1, intro: [['bobby', 'This guy owes the podcast. READ ME HIS TRANSACTIONS? No. WRECK HIS CAR.'], ['bobby', 'He drives the one with the dollar sign. Ram it till it pops.']], win: [['bobby', 'Completely screwed. Next caller.']] },
  street: { title: "BOTTIE'S STREET TEAM", giver: 'bottie', time: 95, need: 6, intro: [['bottie', "STREET TEAM ACTIVATED. HIT SIX SPOTS. PLASTER CLANKIN' IN THE CLOUD."], ['bottie', 'CLANK.']], win: [['bottie', 'NOW STREAMING EVERYWHERE. EVEN THE SEEP.']] },
};
function buildGigBoards() {
  for (const k in GIGS) { const n = NPCS[GIGS[k].giver]; if (!n) continue; const pt = c5Free([n.x + 4.5, n.z + 2.5], 1.5); const g = new THREE.Group(); g.position.set(pt[0], 0, pt[1]); world.add(g);
    box(0.15, 2.2, 0.15, 0x6a4a2a, -0.9, 1.1, 0, g); box(0.15, 2.2, 0.15, 0x6a4a2a, 0.9, 1.1, 0, g); const s = signMesh(['ODD JOB BOARD', GIGS[k].title], 2.2, 1.1, { bg: '#ffd23a', fg: '#222' }); s.position.set(0, 1.8, 0.1); g.add(s); addOutlines(g, true);
    const lab = labelSprite('$ GIG', '#ffd23a', 3.5); lab.position.set(pt[0], 3.6, pt[1]); world.add(lab); GIG_BOARDS.push({ k, x: pt[0], z: pt[1] }); }
}
function gigHud(txt) { let e = document.getElementById('gig5'); if (!e) { e = document.createElement('div'); e.id = 'gig5'; e.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:31;background:#111d;color:#ffd23a;font:900 16px system-ui;padding:6px 14px;border-radius:10px;border:2px solid #ffd23a;pointer-events:none'; document.body.appendChild(e); } e.style.display = txt ? 'block' : 'none'; if (txt) e.textContent = txt; }
function startGig(k) {
  const G = GIGS[k]; Object.assign(GIG, { on: true, k, t: G.time, n: 0, items: [] });
  const base = NPCS[G.giver] || { x: P.x, z: P.z };
  if (k === 'goose') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, r = 12 + (i % 3) * 8; const pt = c5Free([base.x + Math.cos(a) * r, base.z + Math.sin(a) * r], 1); const m = gooseMesh(); m.position.set(pt[0], 0, pt[1]); world.add(m); GIG.items.push({ m, x: pt[0], z: pt[1], yaw: a, fly: 0 }); }
  if (k === 'kyron') { const nodes = RG.nodes.filter(nd => nd.x > -300 && nd.x < 320); for (let i = 0; i < 10; i++) { const nd = nodes[(i * 7 + 3) % nodes.length]; const pt = c5Free([nd.x + 7, nd.z + 7], 1); const m = standee(['KYRON STRAINS', 'STALE & UNFIT'], '#5a5a6a'); m.position.set(pt[0], 0, pt[1]); m.rotation.y = i; world.add(m); GIG.items.push({ m, x: pt[0], z: pt[1], fly: 0 }); } }
  if (k === 'repo') { let best = null, bd = 0; for (const c of TRAFFIC) { const d = Math.hypot(c.x - base.x, c.z - base.z); if (d > 40 && d < 160 && (!best || Math.abs(d - 80) < bd)) { best = c; bd = Math.abs(d - 80); } } best = best || TRAFFIC[0]; GIG.target = best; const lab = labelSprite('$ OWES BOBBY', '#ff4fa8', 5); lab.position.set(0, 3.2, 0); best.mesh.add(lab); GIG.items.push({ lab, car: best }); }
  if (k === 'street') { const pts = [[100, 0], [170, -110], [270, 0], [170, 110], [70, -110], [220, 110]]; for (const [x, z] of pts) { const m = new THREE.Mesh(new THREE.TorusGeometry(3, 0.35, 6, 20), new THREE.MeshBasicMaterial({ color: 0x40a0ff })); m.position.set(x, 3, z); world.add(m); GIG.items.push({ m, x, z, got: false }); } }
  talk(G.intro);
}
function endGig(win) {
  const G = GIGS[GIG.k];
  for (const it of GIG.items) { if (it.m) world.remove(it.m); if (it.lab && it.car) it.car.mesh.remove(it.lab); }
  gigHud(null); GIG.on = false;
  if (win) { const pay = 60 + GIG.n * 15; addCoins(pay); SFX.win(); toast('GIG DONE! +$' + pay, 2); talk(G.win); S.gigBest = S.gigBest || {}; S.gigBest[GIG.k] = Math.max(S.gigBest[GIG.k] || 0, GIG.n); news(pick(['Channel Six: "Local maniac completes ' + G.title.toLowerCase() + '. Mayor calls it temporary."', 'Hal: "Another odd job, another crater." Nigel: "I love craters."'])); save(); }
  else { toast('GIG FAILED (' + GIG.n + '/' + G.need + ')', 2); SFX.fail(); }
}
function tickGig(dt) {
  if (!GIG.on || mode !== 'play') return; const G = GIGS[GIG.k]; GIG.t -= dt;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, sp = P.onFoot ? 0 : Math.hypot(car.vx, car.vz);
  const kickAt = (x, z) => P.onFoot && P.kickT > 0.25 && Math.hypot(P.x + Math.sin(P.yaw) * 1.5 - x, P.z + Math.cos(P.yaw) * 1.5 - z) < 1.8;
  if (GIG.k === 'goose' || GIG.k === 'kyron') for (const it of GIG.items) {
    if (it.fly > 0) { it.fly -= dt; it.vy -= 18 * dt; it.m.position.x += it.vx * dt; it.m.position.z += it.vz * dt; it.m.position.y = Math.max(0, it.m.position.y + it.vy * dt); it.m.rotation.x += dt * 9; if (it.fly <= 0) it.m.visible = false; continue; }
    if (it.done) continue;
    if (GIG.k === 'goose') { const d = Math.hypot(px - it.x, pz - it.z); if (d < 14) { it.yaw = Math.atan2(px - it.x, pz - it.z); const s = (P.onFoot ? 3.5 : -4) * dt; it.x += Math.sin(it.yaw) * s; it.z += Math.cos(it.yaw) * s; if (Math.random() < dt * 0.6) tone(500 + Math.random() * 200, 0.12, 'sawtooth', 0.06); } it.m.position.set(it.x, Math.abs(Math.sin(T * 10 + it.x)) * 0.1, it.z); it.m.rotation.y = it.yaw; }
    const d = Math.hypot(px - it.x, pz - it.z);
    if ((!P.onFoot && sp > 4 && d < 2.4) || kickAt(it.x, it.z)) { it.done = true; it.fly = 2; it.vy = 10; const a = P.onFoot ? P.yaw : Math.atan2(car.vx, car.vz); it.vx = Math.sin(a) * 9; it.vz = Math.cos(a) * 9; GIG.n++; SFX.bonk(); chaos(8); shake(0.2); if (GIG.k === 'goose') { tone(700, 0.25, 'sawtooth', 0.1); toast('HONK! ' + GIG.n + '/12', 0.7); } else toast('UNFIT! ' + GIG.n + '/10', 0.7); }
  }
  if (GIG.k === 'repo' && GIG.target && GIG.target.dead5) { GIG.n = 1; endGig(true); return; }
  if (GIG.k === 'street') for (const it of GIG.items) { if (it.got) continue; it.m.rotation.y += dt * 2; if (Math.hypot(px - it.x, pz - it.z) < 5) { it.got = true; world.remove(it.m); GIG.n++; SFX.coin(); eggSign(["CLANKIN' IN THE CLOUD", 'LIL BOTTIE • OUT NOW'], '#101830', '#40a0ff', it.x + 8, it.z + 8, 0, 2, 3); toast('POSTED ' + GIG.n + '/6', 0.8); } }
  gigHud(G.title + '  ' + Math.max(0, Math.ceil(GIG.t)) + 's  ' + GIG.n + '/' + (GIG.k === 'goose' ? 12 : GIG.k === 'kyron' ? 10 : G.need));
  const total = GIG.k === 'goose' ? 12 : GIG.k === 'kyron' ? 10 : G.need;
  if (GIG.n >= total) endGig(true); else if (GIG.t <= 0) endGig(GIG.n >= G.need);
}
const _bpg9 = buildPartyGate; buildPartyGate = function () { _bpg9(); buildVignettes(); buildEggs5(); };
const _uhr6 = updateHR; updateHR = function (dt) { _uhr6(dt); tickVignettes(dt); tickGig(dt); if (!GIG_BOARDS.length && NPCS.glenn && NPCS.bottie) buildGigBoards(); };
