// ---------------------------------------------------------------- STRUCTURE AND THE VAULTS
if (VA) {
  scene.background.set(0x05070a); scene.fog = new THREE.Fog(0x080a0e, 30, 120);
  hemi.color.set(0xd0d4c8); hemi.intensity = 1.2; keyLight.intensity = .5;
  player.x = 0; player.z = -2; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  const paper = (title, sub, seed) => canvasTex(512, 360, (g, w, h) => { g.fillStyle = '#d8d2bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a4a6a'; g.lineWidth = 1.2;
    const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed); for (let i = 0; i < 14; i++) { const x = 40 + i * 32; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + (r() - .5) * 6, 300); g.stroke(); } // keel frames
    g.beginPath(); g.moveTo(30, 300); g.quadraticCurveTo(w / 2, 340, w - 30, 300); g.stroke(); g.beginPath(); g.moveTo(30, 60); g.lineTo(w - 30, 60); g.stroke();
    g.strokeStyle = '#a03a2a'; for (let i = 0; i < 5; i++) { const x = 40 + ((r() * 14) | 0) * 32; g.beginPath(); g.arc(x, 180 + (r() - .5) * 80, 10, 0, 7); g.stroke(); } // somebody's circles
    g.fillStyle = '#1a2a3a'; g.font = 'bold 20px monospace'; g.fillText(title, 30, 34); g.font = '13px monospace'; g.fillText(sub, 30, 350); g.strokeStyle = '#2a4a6a'; g.strokeRect(10, 10, w - 20, h - 20); }, false);
  const drafts = [['CONSTANCY · SECTION EIGHT · KEEL FRAMES 40-58', 'SURVEY WY 312 · STRUCTURE'], ['CONSTANCY · SECTION EIGHT · LOAD PATHS', 'REVISED · DO NOT CIRCULATE'], ['SPIN BEARING 2 · WY 314 REPAIR', 'AS-BUILT'], ['NUMBER FOUR AIR PLANT · MOUNTS', 'LOWMARKET'], ['FORWARD CAP · VAULT HALLS', 'VOYAGE ORIGINAL'], ['SECTION EIGHT · WATER SHIELD', 'INSPECTION DEFERRED']];
  // Structure: drafting tables under low lamps, drawings pinned along the walls, plan chests, a director's glass office
  const R0 = ROOMS.structure, wood = mat(null, 0x5a4a38, .7, .1);
  let di = 0;
  for (const x of [-5, 0, 5]) for (const z of [-6, -12]) { const g = new THREE.Group(); g.position.set(x, 0, z); level.add(g);
    for (const [lx, lz] of [[-.8, -.5], [.8, -.5], [-.8, .5], [.8, .5]]) box(.06, .9, .06, M.beam, lx, .45, lz, g);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ map: paper(...drafts[di % drafts.length], di + 3), roughness: .9 })); board.rotation.x = -Math.PI / 2 + .45; board.position.set(0, 1.05, 0); g.add(board); di++;
    const lampG = new THREE.Mesh(new THREE.ConeGeometry(.16, .2, 12, 1, true), mat(null, 0x2a4a3a, .5, .5)); lampG.position.set(.6, 1.9, -.2); g.add(lampG);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2, 1.4) })); bulb.position.set(.6, 1.82, -.2); g.add(bulb);
    blockers.push({ x0: x - .95, x1: x + .95, z0: z - .65, z1: z + .65, y1: 1.2 }); }
  for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, z = -3 - (i >> 1) * 6.5, pp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshStandardMaterial({ map: paper(...drafts[(i + 2) % drafts.length], i + 11), roughness: .9 }));
    pp.position.set(side * (R0.x1 - .04), 2, z); pp.rotation.y = -side * Math.PI / 2; level.add(pp); }
  for (const z of [-17, -19.5]) { box(2.4, 1, 1.2, wood, -7, .5, z, level); for (let k = 0; k < 4; k++) box(2.3, .02, .02, M.beam, -7, .2 + k * .22, z + .61, level); blockers.push({ x0: -8.3, x1: -5.7, z0: z - .65, z1: z + .65 }); }
  const glassW = new THREE.MeshStandardMaterial({ color: 0x9ab8c8, transparent: true, opacity: .14, roughness: .05, metalness: .2, depthWrite: false });
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), glassW); g.position.set(5.5, 1.6, -16); level.add(g); box(.08, 3.2, .08, M.beam, 2.5, 1.6, -16, level); box(.08, 3.2, .08, M.beam, 8.5, 1.6, -16, level);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .4), new THREE.MeshBasicMaterial({ map: signTex('T. LINDQVIST · SENIOR BERTH', '#141618', '#c9a24f', 512, 80, 32) })); sign.position.set(5.5, 3, -15.97); level.add(sign);
    box(2.2, .8, 1, wood, 5.5, .4, -19, level); blockers.push({ x0: 2.4, x1: 8.6, z0: -16.1, z1: -15.9, y1: 3 }, { x0: 4.4, x1: 6.6, z0: -19.5, z1: -18.5 }); }
  // records: tall cabinets in rows, every drawer labelled with a section of the drum
  const drawerTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#4a4e52'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = '#3a3e42'; g.fillRect(6, y + 4, w - 12, 56); g.fillStyle = '#d8d2bc'; g.fillRect(w / 2 - 30, y + 18, 60, 16); g.fillStyle = '#2a2e32'; g.fillRect(w / 2 - 20, y + 42, 40, 6); g.fillStyle = '#1a1a1a'; g.font = '11px monospace'; g.fillText('SEC ' + (1 + (Math.random() * 12 | 0)), w / 2 - 24, y + 30); } }, false);
  const cabM = new THREE.MeshStandardMaterial({ map: drawerTex, roughness: .6, metalness: .5 });
  for (const x of [-4, -1.3, 1.3, 4]) { box(1.2, 3.2, 12, cabM, x, 1.6, -38, level, 'fit'); blockers.push({ x0: x - .6, x1: x + .6, z0: -44, z1: -32 }); }
  // the Vaults: preservation pods in rows on a cold floor, frost on the lids, every one empty; the Roll on the walls
  const R2 = ROOMS.vaults, podGeo = new THREE.CapsuleGeometry(.55, 1.6, 6, 16); podGeo.rotateX(Math.PI / 2);
  const podM = new THREE.MeshStandardMaterial({ color: 0xa8b4bc, roughness: .35, metalness: .7 }), lidM = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: .1, metalness: .2, transparent: true, opacity: .35, emissive: 0x2a5a7a, emissiveIntensity: .5, depthWrite: false });
  const pods = [], lids = []; for (let x = R2.x0 + 2.2; x < R2.x1 - 2; x += 2.1) for (let z = R2.z1 - 6; z > R2.z0 + 8; z -= 3.4) { if (Math.abs(x) < 1.6) continue; pods.push([x, z]); }
  const pim = new THREE.InstancedMesh(podGeo, podM, pods.length), lim = new THREE.InstancedMesh(new THREE.SphereGeometry(.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .6, 2.1), lidM, pods.length), m4 = new THREE.Matrix4();
  pods.forEach(([x, z], i) => { pim.setMatrixAt(i, m4.makeTranslation(x, .6, z)); lim.setMatrixAt(i, m4.makeTranslation(x, .95, z)); blockers.push({ x0: x - .6, x1: x + .6, z0: z - 1.2, z1: z + 1.2, y1: 1.2 }); });
  pim.castShadow = true; level.add(pim, lim);
  const names = ['TENDER', 'COLDWRIGHT', 'LEDGER', 'LAMPKEEPER', 'SEALER', 'GAUGE', 'QUILL', 'FERRIER', 'ROPER', 'WARDEN', 'MASON', 'CARDER', 'TANNER', 'FLETCHER', 'BOWYER', 'PILOT', 'STEWARD', 'KEEPER', 'RIGGER', 'COOPER'];
  const rollTex = fresh => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#5a5e5c'; g.fillRect(0, 0, w, h); g.font = '15px Georgia, serif'; g.textAlign = 'center';
    for (let y = 26, k = 0; y < h; y += 22) for (let x = 64; x < w; x += 128, k++) { const nm = names[(k * 7 + y) % names.length] + (k % 3 ? '' : ' ' + (100 + (k * 37) % 220)); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(nm, x + 1, y + 1); g.fillStyle = 'rgba(230,228,215,.75)'; g.fillText(nm, x, y); }
    if (fresh) { g.fillStyle = '#2a2a28'; g.fillRect(w / 2 - 110, h - 90, 220, 40); g.font = 'bold 22px Georgia, serif'; g.fillStyle = '#ffe6b0'; g.fillText('QUILL · WY 318', w / 2, h - 62); } }, false);
  for (const [x, ry, fresh] of [[R2.x0 + .04, Math.PI / 2, false], [R2.x1 - .04, -Math.PI / 2, true]]) { const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 7), new THREE.MeshStandardMaterial({ map: rollTex(fresh), roughness: .85 })); wall.position.set(x, 3.8, (R2.z0 + R2.z1) / 2); wall.rotation.y = ry; level.add(wall); }
  { const back = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), new THREE.MeshStandardMaterial({ map: rollTex(false), roughness: .85 })); back.position.set(0, 3.8, R2.z0 + .04); level.add(back); }
  // the Keeper's lectern at the end, a lamp left on
  box(1.2, 1.1, .8, wood, 0, .55, R2.z0 + 4, level); const lb = new THREE.PointLight(0xffd8a0, 6, 10, 1.5); lb.position.set(0, 2.2, R2.z0 + 4); scene.add(lb); blockers.push({ x0: -.65, x1: .65, z0: R2.z0 + 3.5, z1: R2.z0 + 4.5 });
  XS.frost = []; for (let i = 0; i < 20; i++) XS.frost.push({ x: wr(R2.x0 + 2, R2.x1 - 2), z: wr(R2.z0 + 6, R2.z1 - 4), t: wr(0, 3) });
  // people at work in Structure
  for (const [x, z] of [[-5, -7.2], [5, -12.8], [0, -5.4]]) { const h = humanoid({ suit: 0x4a4a52, trim: 0x22222a, visor: 0x2a1c10, kind: 'civ' }); h.root.position.set(x, 0, z); h.root.rotation.y = Math.PI; const P = ZERO(); P.spine[0] = .35; P.head[0] = .4; P.lArm = [-.6, 0, .2]; P.rArm = [-.7, 0, -.2]; P.lFore[0] = -.8; P.rFore[0] = -.9; h.pose(P, 99, 1); LOOKERS.push({ h, x, z, yaw: Math.PI }); }
}
function vaultsTick(dt) {
  for (const f of XS.frost) if ((f.t -= dt) <= 0 && Math.abs(f.z - player.z) < 20) { f.t = wr(1.5, 3.5); puff(f.x, 1.1, f.z, 0xd8e8f0, 1, .7, 3.5, .1); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .12; }
  if (!XS.seen.structure && player.z < -4) { XS.seen.structure = 1; say('Structure. Engineering offices in the old Constancy section. Lindqvist territory.', 'Every frame in the drum is drawn on a sheet in here. Somebody has been drawing circles on Section Eight.'); }
  if (!XS.seen.records && player.z < -31) { XS.seen.records = 1; say('Records. Every section of the drum, in drawers. Section Eight\'s drawer sticks.', 'My father was a hull rigger. He knew which drawers stick.'); }
  if (!XS.seen.vaults && player.z < -60) { XS.seen.vaults = 1; say('The Vaults. Two hundred and fourteen years of sleep in these pods, every one empty now.', 'Tenders turned them, fed them, cleaned them, eight generations. My mother keeps the Roll on the walls.', 'Quill\'s name is the newest. The cut is still bright.'); }
  xsObjective([['structure', 'Structure'], ['records', 'Records'], ['vaults', 'The Vaults']], 'Walk the Vaults · the Roll is on every wall');
}

if (SP) { MH.intro = () => { objective('Ride Spoke Seven up to the Spine'); say('Spoke Seven. Four minutes from the Floor to the axis, and the floor gets lighter the whole way.', 'They say you can tell a Spine worker by how they put a cup down. Very, very gently.'); }; MH.update = spineTick; }
if (HU) { MH.intro = () => { objective('Watch Harbor pass under a port · The Litter · The Listening, aft'); say('The port gallery. Down here the hull is the floor, and the floor has windows in it.', 'Everything out there goes round once every two minutes. Wait, and it all comes back.'); }; MH.update = hullTick; }
if (VA) { MH.intro = () => { objective('Structure · Records · The Vaults'); say('Forward, toward the cap. Structure first: drawings, records, Lindqvist\'s people.', 'Then the Vaults, where I was born, more or less.'); }; MH.update = vaultsTick; }

// ---- Meridian as one place: travel points between the Floor, the Spine, the Port Gallery and the forward cap.
// Leaving fades to black and loads the next place; arriving skips the title, fades back in, and puts her at the matching spot.
const ARRIVE = (() => { try { const a = sessionStorage.getItem('qb-arrive'); sessionStorage.removeItem('qb-arrive'); return a; } catch (e) { return null; } })();
function travel(hash, arrive, line) { if (G.travelling) return; G.travelling = true; G.input = false; try { sessionStorage.setItem('qb-arrive', arrive); } catch (e) { }
  if (line) say(line); SFX.door && SFX.door(); $('fade').classList.add('on'); setTimeout(() => { location.hash = hash; }, 1100); }
if (ARRIVE) { $('fade').style.transition = 'none'; $('fade').classList.add('on'); setTimeout(function w() { if (player.ready) { begin(); requestAnimationFrame(() => { $('fade').style.transition = ''; $('fade').classList.remove('on'); }); } else setTimeout(w, 150); }, 50); }
const TRAVEL = [];
function travelPoint(id, x, z, r, label, go, signText, sign) { USES.push({ id, x, z, r, label: () => `${KEY.use}: ${label}`, can: () => !G.travelling, use: go }); TRAVEL.push(id);
  if (sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .45), new THREE.MeshBasicMaterial({ map: signTex(signText, '#101418', '#9fd2ff', 512, 96, 30), color: new THREE.Color(1.3, 1.3, 1.3) })); sg.position.set(...sign.p); sg.rotation.y = sign.ry; level.add(sg); } }
if (MF) {
  // Spoke Seven's foot, the hull stair off the promenade, the forward-cap tram at the street's head
  travelPoint('go-spine', 0, -436, 2.6, 'ride Spoke Seven up to the Spine', () => travel('spine', 'spoke', 'Spoke Seven. Four minutes up, and the floor gets lighter all the way.'), 'SPOKE SEVEN · LIFT TO THE SPINE', { p: [0, 3.2, -438.5], ry: 0 });
  box(2.6, 3.2, .3, M.beam, 13.85, 1.6, -40, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -38.6, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -41.4, level);
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), new THREE.MeshBasicMaterial({ color: 0x0a0c0e })); d.position.set(13.7, 1.3, -40); d.rotation.y = -Math.PI / 2; level.add(d); }
  travelPoint('go-hull', 12.8, -40, 2, 'take the hull stair down to the port gallery', () => travel('hull', 'stair', 'Down the hull stair. Forty steps and then the floor has windows in it.'), 'HULL STAIR · PORT GALLERY', { p: [13.6, 3.4, -40], ry: -Math.PI / 2 });
  { const g = new THREE.Group(); g.position.set(-8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-vaults', -8, 23, 2.4, 'take the tram to the forward cap · Structure and the Vaults', () => travel('vaults', 'cap', 'The forward-cap tram. Six stops, and every one of them a little richer.'), 'FORWARD CAP TRAM · STRUCTURE · VAULTS', { p: [-8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'spoke') { player.x = 0; player.z = -428; player.yaw = 0; camYaw = Math.PI; }
  if (ARRIVE === 'stair') { player.x = 11.2; player.z = -40; player.yaw = -Math.PI / 2; camYaw = Math.PI / 2; }
  if (ARRIVE === 'cap') { player.x = -8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
if (SP) { travelPoint('go-floor', 0, 0, 2.6, 'ride Spoke Seven down to the Floor', () => travel('meridian', 'spoke', 'Down. My knees are going to have opinions about this.')); USES[USES.length - 1].can = () => G.zeroG && !G.travelling; }
if (HU) travelPoint('go-floor', 0, -1.5, 2.2, 'take the stair up to the Floor', () => travel('meridian', 'stair', 'Up the stair. The floor stops having windows in it.'), 'STAIR · THE FLOOR', { p: [0, 3, -.18], ry: 0 });
if (VA) travelPoint('go-floor', 0, -1.5, 2.2, 'take the tram back to the Floor', () => travel('meridian', 'cap', 'The tram home. It gets less rich every stop.'), 'TRAM · THE FLOOR', { p: [0, 3, -.18], ry: 0 });

