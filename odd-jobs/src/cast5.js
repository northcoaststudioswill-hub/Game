// ===== cast5.js: full cast (Will: "No exclude no one, full lore, full cast.")
// King Bibi and his dome, the HASBARA desk (IDF HASBARA DESK on the screens, Will's super from Knockout),
// Bobby Screwdriver (reads your transactions), Byron Pains (three hours, no edits, gets bigger when he "wins").
// Written as the lore docs portray the characters. The jokes are on these characters only. =====
CAST.bibi = { name: 'KING BIBI', col: '#f0c030', look: { hat: 'crown', hair: 'ring', hc: 0xe8e8e8, top: 0x22305a, tie: 0xd02030, bot: 0x22305a, brows: 1, acc: ['scepter'] } };
CAST.byron = { name: 'BYRON PAINS', col: '#c09030', look: { hair: 'short', hc: 0x3a2618, beard: 'mustache', bc: 0x3a2618, top: 0x1a1a1e, bot: 0x2f4a78, acc: ['mic2'] } };
CAST.bobby = { name: 'BOBBY SCREWDRIVER', col: '#ff4fa8', look: { hat: 'beanie', hatc: 0x1a1a1e, beard: 'full', bc: 0x5a3418, hc: 0x5a3418, top: 0x1e1e26, bot: 0x2a2a36 } };
Object.assign(IDLE_LINES, {
  bibi: ['I always come back.', 'Next question.', 'That is a red line. This one too.', 'The dome is temporary. Like me. I am not temporary.', 'THE COALITION walks with me.'],
  byron: ['IDIOTS.', 'Ratio? Idiot.', 'Three hours. No edits.', "I'M FORTY FEET TALL.", 'Low value take, chief.'],
  bobby: ['READ ME YOUR TRANSACTIONS.', 'SPREADSHEET. NOW.', 'Red is money out. Lime is money in. You have no lime.', 'Completely screwed. Next caller.'],
});
Object.assign(L3_BARKS, { bibi: ['Both sides. Both domes. Mine is bigger.', 'I came back for the party.'], byron: ['Two towns of idiots. Content.'], bobby: ['Block party budget? Read it to me.'] });
const C5 = { pos: {} };
function c5Free(pt, pad) { freeNear(pt, pad); return pt; }
function c5Sign(lines, w, h, bg, fg, x, y, z, ry, parent) { const s = signMesh(lines, w, h, { bg, fg }); s.position.set(x, y, z); s.rotation.y = ry || 0; (parent || world).add(s); return s; }
function buildCast5() {
  // King Bibi at his south gate, with the desk he beams ideas from inside the Iron Dome
  let p = c5Free([184, 184], 3); C5.pos.bibi = p;
  const bb = placeNPC('bibi', p[0], p[1], -Math.PI / 2 - 0.4); bb.rig.root.scale.setScalar(1.05);
  const g = new THREE.Group(); g.position.set(p[0] + 5, 0, p[1] - 2); world.add(g);
  box(3.6, 1.1, 1.6, 0x6a4a2a, 0, 0.55, 0, g); [-1.1, 0, 1.1].forEach((x, i) => { box(1, 0.7, 0.08, 0x111111, x, 1.6, -0.4, g); });
  c5Sign(['RED LINE'], 3.2, 0.7, '#d02030', '#fff', 0, 2.4, -0.45, 0, g); box(8, 0.04, 0.5, 0xd02030, 0, 0.03, 2.2, g);
  c5Sign(["KING BIBI'S DOME", 'I ALWAYS COME BACK'], 4.6, 1.2, '#22305a', '#f0c030', 0, 3.4, -0.5, 0, g);
  addOutlines(g, true); COLL.push({ x0: g.position.x - 1.9, x1: g.position.x + 1.9, z0: g.position.z - 0.9, z1: g.position.z + 0.9 });
  // Iron Dome, what is left: a ring of struts on the hillside, out on the countryside
  const ir = new THREE.Group(); ir.position.set(252, 0, 226); world.add(ir);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(14, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x6aa84a)); hill.scale.y = 0.28; ir.add(hill);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = new THREE.Group(); s.position.set(Math.cos(a) * 8, 3.6, Math.sin(a) * 8); s.rotation.z = Math.cos(a) * 0.35; s.rotation.x = -Math.sin(a) * 0.35; box(0.5, 4 + (i % 3), 0.5, 0x9a9aa8, 0, 0, 0, s); ir.add(s); }
  c5Sign(['IRON DOME (WHAT IS LEFT)', 'IT WAS TEMPORARY. EVEN HERE.'], 7, 1.6, '#f0f0f0', '#22305a', 0, 2.2, -13, Math.PI, ir); cyl(0.15, 2.2, 0x6a4a2a, -3, 1.1, -13, ir); cyl(0.15, 2.2, 0x6a4a2a, 3, 1.1, -13, ir);
  addOutlines(ir, true, 0.5); CIRC.push({ x: 252, z: 226, r: 9 });
  // Bobby Screwdriver's podcast booth with the big transactions screen
  p = c5Free([252, -62], 4); C5.pos.bobby = p;
  const bo = placeNPC('bobby', p[0], p[1] + 2.2, Math.PI); const hd = bo.rig.head;
  if (hd) [-0.66, 0.66].forEach(x => { box(0.18, 0.5, 0.5, 0xff6fb8, x, 0.55, 0, hd); }); box(0.16, 0.06, 1, 0x1a1a1e, 0, 1.2, 0, hd);
  if (bo.rig.armR) { cyl(0.08, 0.35, 0xf0c030, 0, -0.75, 0.15, bo.rig.armR); cyl(0.03, 0.5, 0xaaaaaa, 0, -1.1, 0.15, bo.rig.armR); }
  const bg = new THREE.Group(); bg.position.set(p[0], 0, p[1]); world.add(bg);
  box(6, 3.6, 0.3, 0x111111, 0, 2.6, -0.6, bg); cyl(0.15, 1.2, 0x333333, 0, 0.6, -0.6, bg); box(3, 0.9, 1.2, 0x2a2a36, 0, 0.45, 0.8, bg);
  C5.screen = c5Sign(['THE SCREWDRIVER PODCAST', 'READ ME YOUR TRANSACTIONS.', 'SPREADSHEET. NOW.'], 5.6, 3.2, '#101418', '#9cff4a', 0, 2.6, -0.43, 0, bg);
  addOutlines(bg, true); COLL.push({ x0: p[0] - 3, x1: p[0] + 3, z0: p[1] - 0.8, z1: p[1] - 0.4 });
  // Byron Pains, between the domes: forty feet tall does not fit under either one
  p = c5Free([9, -46], 2); C5.pos.byron = p;
  placeNPC('byron', p[0], p[1] - 1.6, 0);
  const by = new THREE.Group(); by.position.set(p[0], 0, p[1]); world.add(by);
  box(3.2, 0.12, 1.4, 0x6a4a2a, 0, 1, 0, by); [-1.4, 1.4].forEach(x => cyl(0.08, 1, 0x333333, x, 0.5, 0, by)); cyl(0.05, 0.9, 0x222222, 0.8, 1.45, 0, by); sph(0.15, 0x444444, 0.8, 1.95, -0.2, by);
  c5Sign(['BYRON PAINS', 'THREE HOURS. NO EDITS.'], 4, 1.1, '#c09030', '#111', 0, 3.4, 0.8, Math.PI, by); cyl(0.1, 3, 0x333333, -1.9, 1.5, 0.8, by); cyl(0.1, 3, 0x333333, 1.9, 1.5, 0.8, by);
  addOutlines(by, true);
  // the HASBARA desk by Will & Erin's: three screens, IDF / HASBARA / DESK
  p = c5Free([134, 21], 2.5); C5.pos.desk = p;
  const dk = new THREE.Group(); dk.position.set(p[0], 0, p[1]); world.add(dk);
  box(3.4, 1, 1.4, 0x3a3a48, 0, 0.5, 0, dk); C5.dscreens = ['IDF', 'HASBARA', 'DESK'].map((t, i) => { box(1.05, 0.75, 0.1, 0x111111, -1.1 + i * 1.1, 1.55, -0.45, dk); return c5Sign([t], 0.95, 0.62, '#1440a0', '#fff', -1.1 + i * 1.1, 1.55, -0.39, 0, dk); });
  c5Sign(['HASBARA MEANS EXPLAINING', '(the word stays)'], 3.4, 0.8, '#f0c030', '#22305a', 0, 2.6, -0.5, 0, dk);
  addOutlines(dk, true); COLL.push({ x0: p[0] - 1.7, x1: p[0] + 1.7, z0: p[1] - 0.7, z1: p[1] + 0.7 });
  // street lore billboards
  [[60, 186, ['BACK BIBI', 'I ALWAYS COME BACK • NEXT QUESTION'], '#22305a', '#f0c030', 0], [-60, 186, ['THE SCREWDRIVER PODCAST', 'READ ME YOUR TRANSACTIONS.'], '#101418', '#9cff4a', 0], [30, -60, ["BYRON PAINS: I'M FORTY FEET TALL", 'THREE HOURS. NO EDITS. NO DOMES.'], '#c09030', '#111', Math.PI / 2]].forEach(([x, z, l, bgc, fg, ry]) => {
    const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = ry; world.add(q); cyl(0.25, 5, 0x6a6a6a, -3.5, 2.5, 0, q); cyl(0.25, 5, 0x6a6a6a, 3.5, 2.5, 0, q); c5Sign(l, 9, 2.4, bgc, fg, 0, 5.6, 0, 0, q); billboardDetail24(q, 'pole'); addOutlines(q, true);
  });
}
const _bpg5 = buildPartyGate; buildPartyGate = function () { _bpg5(); buildCast5(); };
// ---- THE KING'S ORDER: King Bibi wants a combo meal, to go (from Gas-N-Go, all the way over in Glenn's dome) ----
const BIBI_FOOD = [-110, 16];
let c5Beacon = null;
function c5SetBeacon(pt) { if (!c5Beacon) { c5Beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 60, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xf0c030, transparent: true, opacity: 0.35, depthWrite: false })); world.add(c5Beacon); } c5Beacon.visible = !!pt; if (pt) c5Beacon.position.set(pt[0], 30, pt[1]); }
function bobbyRead() {
  const cars = (S.cars || []).length, fits = Object.values(S.fits || {}).reduce((a, b) => a + (b ? b.length : 0), 0), money = S.coins != null ? S.coins : (S.money || 0);
  const lines = ['READ ME YOUR TRANSACTIONS.', 'CARS OWNED: ' + cars + '  (money out)', 'OUTFITS: ' + fits + '  (money out)', 'CASH: $' + money + (money > 500 ? '  (lime!)' : '  (no lime)'), money > 2000 ? 'VERDICT: suspiciously fine' : 'VERDICT: COMPLETELY SCREWED'];
  if (C5.screen) { const old = C5.screen.material.map; C5.screen.material.map = textTex(lines, { bg: '#101418', fg: money > 2000 ? '#9cff4a' : '#ff5a4a' }); C5.screen.material.needsUpdate = true; if (old) old.dispose(); }
  return lines;
}
function hasbaraBit() {
  const star = LV().star;
  if (star !== 'will') { talk([[star, 'Three screens. IDF. HASBARA. DESK.'], [star, 'It is Will\'s desk. A sticky note says: "HASBARA MEANS EXPLAINING."']]); return; }
  C5.dscreens.forEach((s, i) => { s.material.map = textTex([['WHO IS', 'THE BAD', 'GUY?'][i]], { bg: '#c01020', fg: '#fff' }); s.material.needsUpdate = true; });
  let bar = document.getElementById('hasbar'); if (!bar) { bar = document.createElement('div'); bar.id = 'hasbar'; bar.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:40;background:#111c;color:#fff;font:900 14px system-ui;padding:8px 14px;border:2px solid #f0c030;border-radius:8px;pointer-events:none'; document.body.appendChild(bar); }
  bar.style.display = 'block'; let k = 0; const iv = setInterval(() => { k += 10; bar.textContent = 'INSTALLING NARRATIVE ' + Math.min(100, k) + '%'; if (k >= 110) { clearInterval(iv); bar.style.display = 'none'; } }, 160);
  for (const q of PEDS) if (q.down <= 0 && dist2(q.x, q.z, P.x, P.z) < 1600) rigAct(q.rig, 'shrug', 3);
  C5.march = { t: 6, rigs: [0, 1, 2, 3, 4].map(i => { const r = makeRig(Object.assign({}, CAST.bibi.look)); r.root.scale.setScalar(0.55); r.root.position.set(P.x - 12 + i * 1.6, 0, P.z + 5); r.root.rotation.y = Math.PI / 2; world.add(r.root); return r; }) };
  talk([['will', 'HASBARA.'], ['will', 'Target on the middle screen. Thread posted.'], ['marcus', 'Bro.'], ['erin', 'Five King Bibis just marched through our yard.']], () => { C5.dscreens.forEach((s, i) => { s.material.map = textTex([['IDF', 'HASBARA', 'DESK'][i]], { bg: '#1440a0', fg: '#fff' }); s.material.needsUpdate = true; }); });
}
function byronBit() {
  const n = NPCS.byron, star = LV().star; C5.byronWins = (C5.byronWins || 0);
  if (C5.byronWins < 2) { C5.byronWins++; const s = 1 + C5.byronWins * 0.35; n.rig.root.scale.setScalar(s); talk([['byron', C5.byronWins === 1 ? 'Welcome to hour three. No edits. Your car? Low value. Idiot.' : "Ratio? IDIOT. I'm getting bigger. I'M FORTY FEET TALL."], [star, C5.byronWins === 1 ? 'I just asked for directions.' : 'You are about nine feet tall.']]); rigAct(n.rig, 'angry', 2); }
  else { C5.byronWins = 0; n.rig.root.scale.setScalar(1); talk([[star, 'Okay. Directions, sources, and you have been live for eleven hours.'], ['byron', '...'], ['byron', 'Break. We are taking a break.']], () => addCoins(25)); rigAct(n.rig, 'shrug', 2); }
}
const _ia5 = interactables;
interactables = function () {
  const L = _ia5(); if (!NPCS.bibi || MS) return L;
  const j = S.bibiJob || 0;
  L.push({ x: NPCS.bibi.x, z: NPCS.bibi.z, r: 5, label: j === 0 ? "KING BIBI: THE KING'S ORDER" : j === 1 ? 'KING BIBI (waiting on a combo meal)' : 'KING BIBI: DELIVER THE COMBO MEAL', npc: NPCS.bibi, go: () => {
    if (j === 0) { S.bibiJob = 1; c5SetBeacon(BIBI_FOOD); talk([['bibi', 'You. A combo meal. To go. From the Gas-N-Go.'], [LV().star, "That's in Mayor Glenn's dome."], ['bibi', 'I always come back. You will come back. Next question.']]); }
    else if (j === 1) talk([['bibi', 'The order stands. Gas-N-Go. That is a red line.']]);
    else { S.bibiJob = 0; c5SetBeacon(null); addCoins(75); talk([['bibi', 'Cold. Perfect. The coalition thanks you.'], ['bibi', 'Same time tomorrow. I always come back.']]); }
    save(); } });
  if ((S.bibiJob || 0) === 1) L.push({ x: BIBI_FOOD[0], z: BIBI_FOOD[1], r: 6, label: 'PICK UP: KING BIBI\'S COMBO MEAL', go: () => { S.bibiJob = 2; c5SetBeacon(C5.pos.bibi); toast('COMBO MEAL, TO GO. Back to King Bibi\'s dome.', 2.2); save(); } });
  L.push({ x: NPCS.bobby.x, z: NPCS.bobby.z, r: 5, label: 'BOBBY SCREWDRIVER: READ YOUR TRANSACTIONS', npc: NPCS.bobby, go: () => { const l = bobbyRead(); talk([['bobby', l[0]], [LV().star, 'Um. Cars, outfits, repairs...'], ['bobby', l[4].replace('VERDICT: ', '') + '. Next caller.']]); } });
  L.push({ x: NPCS.byron.x, z: NPCS.byron.z, r: 5, label: 'BYRON PAINS: JOIN THE PODCAST', npc: NPCS.byron, go: byronBit });
  if (P.onFoot) L.push({ x: C5.pos.desk[0], z: C5.pos.desk[1] + 1.6, r: 3.5, label: 'THE HASBARA DESK', go: hasbaraBit });
  return L;
};
setInterval(() => { const m = C5.march; if (!m) return; m.t -= 0.05; m.rigs.forEach((r, i) => { r.root.position.x += 0.3; r.root.position.y = Math.abs(Math.sin(m.t * 12 + i)) * 0.15; }); if (m.t <= 0) { m.rigs.forEach(r => world.remove(r.root)); C5.march = null; } }, 50);
setTimeout(() => { if ((S.bibiJob || 0) === 1) c5SetBeacon(BIBI_FOOD); else if (S.bibiJob === 2 && C5.pos.bibi) c5SetBeacon(C5.pos.bibi); }, 500);
