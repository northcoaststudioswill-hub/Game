// ===== openworld.js: ONE seamless world. Chapters (Zeke -> Will -> Erin) unlock in place, no level select =====
// --- new roads: South Gate out of the Dome, the Lantern Bypass highway, Seep Creek bridge, Sproutwild meadow ---
ROADS.push([-160, 150, -160, 210], [-160, 210, 170, 210], [170, 170, 170, 210]); // Lantern Bypass: Glenn's South Gate -> Seep Creek -> King Bibi's south gate
const SOUTH_GATE = { x: -160, z: DR };
function buildOpenExtras() {
  // South Gate arch (the Dome wall has a gap here too, see collideStatic)
  const g = new THREE.Group(); g.position.set(SOUTH_GATE.x, 0, SOUTH_GATE.z);
  box(1.6, 12, 1.6, 0x6a6e78, -8, 6, 0, g); box(1.6, 12, 1.6, 0x6a6e78, 8, 6, 0, g); box(17.6, 2, 1.8, 0x585c66, 0, 12, 0, g);
  const s = signMesh(['SOUTH GATE', 'ALSO TEMPORARY'], 9, 2, { bg: '#ffe14a', fg: '#222' }); s.position.set(0, 12, 0.95); g.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = -0.95; g.add(s2);
  world.add(g); COLL.push({ x0: SOUTH_GATE.x - 8.8, x1: SOUTH_GATE.x - 7.2, z0: SOUTH_GATE.z - 0.8, z1: SOUTH_GATE.z + 0.8 }, { x0: SOUTH_GATE.x + 7.2, x1: SOUTH_GATE.x + 8.8, z0: SOUTH_GATE.z - 0.8, z1: SOUTH_GATE.z + 0.8 });
  // Seep Creek: runs from the Seep down under the highway; the Lantern Bypass crosses it on a bridge
  const creek = new THREE.Mesh(new THREE.PlaneGeometry(10, 120), new THREE.MeshLambertMaterial({ color: 0x3a8a9a })); creek.rotation.x = -Math.PI / 2; creek.position.set(20, 0.03, 225); creek.userData.noOutline = true; world.add(creek);
  const br = new THREE.Group(); br.position.set(20, 0, 195);
  box(18, 0.6, ROAD_W + 2, 0x8a8478, 0, 0.35, 0, br); br.position.z = 210; box(18, 1.2, 0.5, 0xc84a3a, 0, 1.2, ROAD_W / 2 + 0.8, br); box(18, 1.2, 0.5, 0xc84a3a, 0, 1.2, -ROAD_W / 2 - 0.8, br);
  for (let i = -2; i <= 2; i++) { box(0.4, 2.4, 0.4, 0xc84a3a, i * 4, 1.2, ROAD_W / 2 + 0.8, br); box(0.4, 2.4, 0.4, 0xc84a3a, i * 4, 1.2, -ROAD_W / 2 - 0.8, br); }
  const bs = signMesh(['SEEP CREEK BRIDGE', 'DO NOT DRINK. DO NOT LISTEN.'], 6, 1.4, { bg: '#ff2aa8', fg: '#fff' }); bs.position.set(0, 3.2, ROAD_W / 2 + 0.8); br.add(bs);
  world.add(br);
  // highway signs
  [[-120, 201, ['LANTERN BYPASS', "← GLENN'S DOME  •  KING BIBI'S DOME →"]], [110, 201, ['LANTERN BYPASS', 'SPROUTWILD • THE SEEP • COUNTRYSIDE']]].forEach(([x, z, l]) => { const q = new THREE.Group(); q.position.set(x, 0, z); cyl(0.2, 5, 0x555555, -3, 2.5, 0, q); cyl(0.2, 5, 0x555555, 3, 2.5, 0, q); const m = signMesh(l, 7, 1.8, { bg: '#2a7a3a', fg: '#fff' }); m.position.set(0, 5, 0.1); q.add(m); world.add(q); });
  // Sproutwild meadow south of the bypass: giant sprouts, a gate sign, fences
  const sw = new THREE.Group(); sw.position.set(100, 0, 240);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(110, 40), M(0x7ad850)); gnd.rotation.x = -Math.PI / 2; gnd.position.y = 0.03; gnd.userData.noOutline = true; sw.add(gnd);
  for (let i = 0; i < 9; i++) { const x = -48 + i * 12, z = (i % 2 ? 6 : -6), h = 2 + (i % 3); sph(h * 0.6, 0x8ae860, x, h * 0.6, z, sw, { emissive: 0x204010, emissiveIntensity: 0.3 }); cone(h * 0.2, h * 0.6, 0x3a8a2a, x, h * 1.3, z, sw); box(0.3, 0.3, 0.1, 0x111111, x - h * 0.2, h * 0.7, z + h * 0.58, sw); box(0.3, 0.3, 0.1, 0x111111, x + h * 0.2, h * 0.7, z + h * 0.58, sw); CIRC.push({ x: 100 + x, z: 240 + z, r: h * 0.6 }); }
  const sg = signMesh(['SPROUTWILD', 'SPROUTS EAT SOCKS • CLOSE THE GATE'], 9, 2, { bg: '#3a8a2a', fg: '#fff' }); sg.position.set(0, 4, -19); sw.add(sg); cyl(0.2, 4, 0x6a4a2a, -4.4, 2, -19, sw); cyl(0.2, 4, 0x6a4a2a, 4.4, 2, -19, sw);
  world.add(sw); addOutlines(g, false); addOutlines(br, true); addOutlines(sw, true, 0.5);
}
const _bpg = buildPartyGate; buildPartyGate = function () { _bpg(); buildOpenExtras(); };
// --- one save, one story ---
const STORY_LEN = 32;
function chapterOf(story) { return story < 8 ? 1 : story < 16 ? 2 : story < 24 ? 3 : 4; }
function decorateS(s) {
  const ch = () => chapterOf(s.story), star = () => LEVELS[ch()].star, fk = () => star() + (ch() === 4 ? '4' : ''), fit = () => (s.fits[fk()] = s.fits[fk()] || { o: 0, own: [0] });
  const def = (k, get, set) => Object.defineProperty(s, k, { get, set: set || (() => { }), enumerable: false, configurable: true });
  def('level', ch); def('mDone', () => s.story - (ch() - 1) * 8, v => { s.story = Math.min(STORY_LEN, (ch() - 1) * 8 + v); });
  def('races', () => s.raceW[RCH || ch()] || (s.raceW[RCH || ch()] = [false, false, false]), v => { s.raceW[RCH || ch()] = v; });
  def('bonus', () => !!s.bonusW[RCH || ch()], v => { s.bonusW[RCH || ch()] = v; });
  def('outfit', () => fit().o, v => { fit().o = v; }); def('outfits', () => fit().own, v => { fit().own = v; });
  return s;
}
function freshState() { return decorateS({ v: 2, coins: 0, debt: 0, story: 0, raceW: {}, bonusW: {}, fits: {}, cards: [], drones: [], gags: [], cars: ['hatch'], car: 'hatch', broken: [], busts: 0, smashed: 0, bonked: 0, chases: 0, seenIntro: false, time: 13.5, notes: [] }); }
const SAVE_KEY = 'oddjobs_world_v1';
save = function () { try { S.broken = PROPS.filter(p => p.broken && p.type !== 'boulder').map(p => p.id); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } };
load = function () { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 2) { S = Object.assign(freshState(), s); decorateS(S); return true; } } catch (e) { } return false; };
hasSave = function () { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return !!(s && s.v === 2); } catch (e) { return false; } };
S = freshState();
// --- the playable lead follows the story chapter; swapping happens where you stand ---
function applyStarVisibility() { const L = LV(); for (const id in NPCS) NPCS[id].rig.root.visible = id !== L.star; }
function worldStart() {
  const L = LV(); if (!S.cars.includes(L.defCar)) S.cars.push(L.defCar);
  if (!P.onFoot) exitCar(); spawnCar(S.cars.includes(S.car) ? S.car : L.defCar, ...L.carSpawn); P.x = L.home[0]; P.z = L.home[1]; P.y = 0; P.onFoot = true;
  applyStarVisibility(); refreshCollectibleVis(); buildPlayerRig(); setClock(S.level === 2 ? 16 : S.level === 3 ? 11 : S.level === 4 ? 19 : 13.5); save();
}
function switchStar() {
  if (MS) { endMissionCommon(); MS = null; } if (HR.chase) endChase(false);
  const L = LV(); if (!S.cars.includes(L.defCar)) S.cars.push(L.defCar);
  if (!P.onFoot) exitCar(); const pt = roadPointNear(P.x, P.z, 8); spawnCar(L.defCar, pt[0], pt[1], 0); S.car = L.defCar;
  applyStarVisibility(); buildPlayerRig(); save(); toast('NOW PLAYING: ' + L.starName.toUpperCase(), 2.2);
}
function setChapter(n) { S.story = (n - 1) * 8; switchStar(); }
function showLevelComplete() {
  const done = LEVELS[chapterOf(S.story - 1)] || LV(), fin = S.story >= STORY_LEN;
  if (!fin) switchStar();
  openPanel('<h2>CHAPTER ' + done.n + ' COMPLETE</h2><p><b>' + done.name + '</b>, starring ' + done.starName + '. Nobody learned anything. Mostly.</p>' + progressHTML() +
    (fin ? '<p><b>That is the whole story so far.</b> The world stays open: cards, drones, gags, races.</p>' : '<p>Next: <b>Chapter ' + LV().n + ' ' + LV().name + '</b>, starring <b>' + LV().starName + '</b>. Same world. Look for the yellow !</p>') +
    '<button class="btn" id="pOk">' + (fin ? 'KEEP ROAMING' : 'CONTINUE AS ' + LV().starName.toUpperCase()) + '</button>');
  $('pOk').onclick = () => { closePanel(); if (!fin) startLevelIntro(); };
}
// --- every chapter's collectibles live in the one world all the time ---
const _bc = buildCollectibles;
function blockedAt(x, z, pad) { return COLL.some(b => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad); }
function freeNear(pt, pad = 2.5) { // nudge a pickup / gag out of any building that landed on it
  const [x0, z0] = pt; if (!blockedAt(x0, z0, pad)) return;
  for (let r = 3; r < 40; r += 2) for (let a = 0; a < 16; a++) { const x = x0 + Math.cos(a / 16 * 6.283) * r, z = z0 + Math.sin(a / 16 * 6.283) * r; if (!blockedAt(x, z, pad)) { pt[0] = x; pt[1] = z; return; } }
}
function freeObj(o) { const pt = [o.x, o.z]; freeNear(pt); o.x = pt[0]; o.z = pt[1]; }
buildCollectibles = function () {
  [L1_DRONES, L2_DRONES, L3_DRONES, SPROUT_SPOTS, CAN_SPOTS].forEach(a => a.forEach(pt => freeNear(pt)));
  [L1_CARDS, L2_CARDS, L3_CARDS, L1_GAGS, L2_GAGS, L3_GAGS].forEach(a => a.forEach(freeObj));
  _bc(); DRONES.forEach(d => d.i = d.lvl * 100 + d.i % 100); CARDS.forEach(c => c.i = c.lvl * 100 + c.i % 100); GAGS.forEach(g => g.i = g.lvl * 100 + g.i % 100); };
refreshCollectibleVis = function () {
  DRONES.forEach(d => { d.dead = S.drones.includes(d.i); d.mesh.visible = !d.dead; d.mesh.position.y = 2.2; d.vy = 0; });
  CARDS.forEach(c => c.mesh.visible = !S.cards.includes(c.i)); GAGS.forEach(g => g.mesh.visible = true);
  PICKUPS.forEach(p => { p.got = S.notes.includes(p.kind + p.i); p.mesh.visible = !p.got; });
};
progressHTML = function () {
  const owned = S.cars.map(c => VEH[c].name).join(', '); let races = 0, bon = 0; for (const k in S.raceW) races += S.raceW[k].filter(Boolean).length; for (const k in S.bonusW) bon += S.bonusW[k] ? 1 : 0;
  return '<div class="row">Story <b>' + Math.min(S.story, STORY_LEN) + ' / ' + STORY_LEN + '</b> • Chapter <b>' + S.level + ' (' + LV().starName + ')</b></div>' +
    '<div class="row">Street races <b>' + races + ' / 12</b> • bonus <b>' + bon + ' / 4</b></div><div class="row">Collector cards <b>' + S.cards.length + ' / ' + CARDS.length + '</b></div>' +
    '<div class="row">Data Center drones <b>' + S.drones.length + ' / ' + DRONES.length + '</b></div><div class="row">Gags <b>' + S.gags.length + ' / ' + GAGS.length + '</b></div>' +
    '<div class="row">Patch notes & Diane\'s notes <b>' + S.notes.length + ' / 16</b></div><div class="row">Outfits (' + LV().starName + ') <b>' + S.outfits.length + ' / 4</b></div><div class="row" style="display:block">Cars: ' + owned + '</div>';
};
// races: every unlocked chapter's race giver stays open in the world
function offerRace(n, idx) {
  RCH = n; const m = raceMission(LEVELS[n].races[idx], idx); RCH = 0;
  const su = m.setup, wi = m.win, cl = m.cleanup;
  m.setup = M => { RCH = n; su(M); }; m.win = () => { RCH = n; wi(); RCH = 0; }; m.cleanup = M => { cl(M); RCH = 0; };
  offerMission(m);
}
function raceSlots() { const out = []; for (let n = 1; n <= S.level; n++) { RCH = n; const ri = S.races.findIndex(r => !r); RCH = 0; out.push([n, ri]); } return out; }
// aerial view for the wide "both towns" shot
let AERIAL = 0;
const _ucam = updateCamera;
updateCamera = function (dt) { _ucam(dt); if (AERIAL) { camera.far = 2500; camera.updateProjectionMatrix(); scene.fog.far = 2500; camera.position.set(-20, 430, 420); camera.lookAt(-10, 0, 20); } };
