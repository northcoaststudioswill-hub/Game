// ===== lore.js: street dressing, billboards, storefronts, ramps, ambient cast lines =====
const FILLER = []; // filled by buildFiller
const SHOPS_MB = ["Gary's Cooler", "Vern's Night Shift", "Mort's Minute", 'Swear Jar Savings & Loan', 'H.O.A. Annex', "Big Keith's K9K9 Studio", "Scapula's Jaw Clinic", "Triston's Aura Academy", "Linda's Pool Supply", "Volt's Stream Cave", 'The Dome Gift Shop', 'Patch Notes Print Shop', 'Drain Daddies Depot', 'Incident Report Office', 'Pump Four Memorial Car Wash', 'Temporary Housing (Permanent)'];
const SHOPS_PL = ["Ranger's Cabin", "Grandpa's Shed", 'Sprout Patch Nursery', 'Willow Falls Bait & Tackle', 'The Hearth', 'Bessie Watch HQ', 'Pocket Lantern Post Office', 'Slopverse Survivors Club', "The Whetstone", 'Glimmer & Co.', 'Wending Lake Rentals', 'Crooked River Coffee', 'Guardians of the Light Society', 'North Light Souvenirs'];
const SHOP_TAG = { "Gary's Cooler": '(Gary did the work)', "Vern's Night Shift": 'WE WALK HERE', "Mort's Minute": 'DO NOT PICK THE MINUTES', 'Swear Jar Savings & Loan': '$5 A SWEAR', "Big Keith's K9K9 Studio": 'SORRY. IT IS LIVE.', "Scapula's Jaw Clinic": 'YOU ARE A FOUR', "Triston's Aura Academy": '+1 AURA', "Linda's Pool Supply": 'DIVORCED. THRIVING.', "Volt's Stream Cave": 'USE CODE ZEKE', 'The Dome Gift Shop': 'TEMPORARY SOUVENIRS', 'Patch Notes Print Shop': '0.47 SHIPPED', 'Incident Report Office': 'FILE ONE TODAY', 'Pump Four Memorial Car Wash': 'IT MADE A NOISE', "Ranger's Cabin": 'WOOD STOVE LIT', "Grandpa's Shed": 'KNOCK FIRST', 'Sprout Patch Nursery': 'THEY HOP', 'Slopverse Survivors Club': 'MEETS TUESDAYS', 'Bessie Watch HQ': 'NOBODY ELSE NAME HER', 'The Whetstone': 'SHARPENING', 'Glimmer & Co.': 'THREE IN EVERY PLACE', 'Guardians of the Light Society': 'A DIM GUARDIAN SPELLS PERIL' };
const BILLBOARDS = [
  [-200, 6, 0, ['VOTE GLENN.', 'FIRST TIME. NOT THE LAST.'], '#b8a8e8'], [-60, 40, 1, ['HOLD THAT NOTE!', 'TONIGHT AT 8 • CHANNEL SIX'], '#ff7ad8'],
  [-160, -60, 1, ["BRICK'S LINES", 'GARY SPEAKS: +9000'], '#20a0a8'], [-110, -84, 0, ["VERN'S DRIVE-THRU", '★★☆☆☆ (VERN)'], '#8898a8'],
  [-250, 96, 0, ['ZUCCHINI 2 FOR 1', "JUNE'S FARM STAND"], '#e86a5a'], [-60, -60, 1, ['THE DOME: DAY 1468', 'STILL TEMPORARY'], '#ffe14a'],
  [-260, -30, 1, ['LIL CACHE SPAWN REPORT', '47 FILED. 0 HARMED.'], '#58d8b0'], [-30, 6, 0, ['WEDDING DATE: MONDAY', '(WITH TESTS) — ZEKE'], '#e0a820'],
  [100, 6, 0, ['FLOW PROS PLUMBING', 'ALL GAS, BRO • 5 STARS (PER MARCUS)'], '#e88020'], [270, 50, 1, ["CLANKIN' IN THE CLOUD", 'LIL BOTTIE • OUT NOW'], '#40a0ff'],
  [170, -60, 1, ['SUNKEEP', 'KEEP THE LIGHT. CALL THE LIGHT.'], '#ffb030'], [220, 116, 0, ['HEARTHSIDE STREET', 'NORMAL NOW. MOSTLY.'], '#30a898'],
  [70, -70, 1, ['GUARDIANS OF THE LIGHT', 'A DIM GUARDIAN SPELLS PERIL'], '#ffd866'], [240, -104, 0, ['OUTDOOR CAT SPOTTED', 'DO NOT FEED. HE IS FED.'], '#c0a080'],
  [270, -60, 1, ['THE BLOCK PARTY', 'SATURDAY (TEMPORARILY)'], '#9070d0'], [140, 116, 0, ['THREE TENTS AND A DREAM', 'EST. BEFORE PAPPY'], '#a0a0b0'],
];
const RAMPS = [ // x, z, yaw (direction you drive up), length, width, height
  [-160, 40, 0, 10, 7, 2.6], [-60, -30, Math.PI, 10, 7, 2.6], [-210, -90, Math.PI / 2, 10, 7, 2.4], [40, 0, Math.PI / 2, 12, 8, 3.2],
  [170, 60, 0, 10, 7, 2.8], [270, -40, Math.PI, 10, 7, 2.8], [120, 110, -Math.PI / 2, 10, 7, 2.6], [170, -140, Math.PI, 10, 7, 3],
];
function rampGeo(len, w, h) {
  const g = new THREE.BufferGeometry(), L = len / 2, W = w / 2;
  const v = [-W, 0, -L, W, 0, -L, W, 0, L, -W, 0, L, -W, h, L, W, h, L];
  const idx = [0, 2, 1, 0, 3, 2, 0, 4, 3, 1, 2, 5, 0, 1, 5, 0, 5, 4, 3, 4, 5, 3, 5, 2];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
function buildRamps() {
  RAMPS.forEach(([x, z, yaw, len, w, h]) => { const m = new THREE.Mesh(rampGeo(len, w, h), M(0xffb030)); m.position.set(x, 0.05, z); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; world.add(m);
    for (let i = 0; i < 3; i++) { const s = box(w * 0.9, 0.06, 0.6, 0x222222, 0, h * (i + 1) / 4 + 0.05, -len / 2 + len * (i + 1) / 4, m); s.rotation.x = -Math.atan2(h, len); }
  });
}
// ground height + slope under (x,z): returns [h, slopeAlongYaw, rampYaw] or null
function rampAt(x, z) {
  for (const [rx, rz, yaw, len, w, h] of RAMPS) {
    const dx = x - rx, dz = z - rz, u = dx * Math.sin(yaw) + dz * Math.cos(yaw), s = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    if (Math.abs(s) < w / 2 && u > -len / 2 && u < len / 2) return [h * (u + len / 2) / len, h / len, yaw];
  }
  return null;
}
function decorateStreets() {
  // sidewalks
  const sw = M(0xcfc8b8);
  for (const [x1, z1, x2, z2] of ROADS) { const vert = x1 === x2, len = vert ? Math.abs(z2 - z1) : Math.abs(x2 - x1);
    for (const sd of [-1, 1]) { const m = new THREE.Mesh(geoBox, sw); m.scale.set(vert ? 3.2 : len, 0.14, vert ? len : 3.2); m.position.set(vert ? x1 + sd * 7.8 : (x1 + x2) / 2, 0.07, vert ? (z1 + z2) / 2 : z1 + sd * 7.8); m.receiveShadow = true; m.userData.noOutline = true; world.add(m); } }
  // billboards
  BILLBOARDS.forEach(([x, z, rot, lines, col]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot ? Math.PI / 2 : 0; world.add(g);
    box(0.4, 7, 0.4, 0x5a4a3a, -3.5, 3.5, 0, g); box(0.4, 7, 0.4, 0x5a4a3a, 3.5, 3.5, 0, g); box(9.4, 4.2, 0.3, 0x222222, 0, 7.6, 0, g);
    const s = signMesh(lines, 9, 3.8, { bg: col, w: 512, h: 216 }); s.position.set(0, 7.6, 0.17); g.add(s); const s2 = s.clone(); s2.position.z = -0.17; s2.rotation.y = Math.PI; g.add(s2); billboardDetail24(g, 'post');
    if (!onRoad(x, z, 0)) CIRC.push({ x: x + (rot ? 0 : -3.5), z: z + (rot ? -3.5 : 0), r: 0.5 }), CIRC.push({ x: x + (rot ? 0 : 3.5), z: z + (rot ? 3.5 : 0), r: 0.5 });
  });
  // storefront names on filler buildings + PL fenced yards
  let mi = 0, pi = 0;
  FILLER.forEach(b => {
    const mb = inDome(b.x, b.z);
    const name = mb ? SHOPS_MB[mi++] : (pi < SHOPS_PL.length && (pi++ % 1 === 0) ? SHOPS_PL[pi - 1] : null);
    // face toward nearest road
    let best = null, bd = 1e9; for (const [fx, fz, ry] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) { const tx = b.x + fx * (b.w / 2 + 8), tz = b.z + fz * (b.d / 2 + 8); if (onRoad(tx, tz, 2)) { const d = 0; if (d < bd) { bd = d; best = [fx, fz, ry]; } } }
    if (!best) best = [0, 1, 0];
    if (name) { const s = signMesh([name.toUpperCase(), SHOP_TAG[name] || ''], Math.min(b.w, b.d, 12) * 0.9 + 2, 2.2, { bg: pick(['#fff3c8', '#ffe0e8', '#d8f0ff', '#e8ffd8', '#fff']), w: 512, h: 128 }); s.position.set(b.x + best[0] * (b.w / 2 + 0.25), b.h * 0.78, b.z + best[1] * (b.d / 2 + 0.25)); s.rotation.y = best[2]; world.add(s); b.name = name; }
    if (!mb && srand() < 0.6) { // picket yard in front
      const fx = best[0], fz = best[1], yw = b.w + 4, yd = 5; const cx = b.x + fx * (b.w / 2 + 2.5), cz = b.z + fz * (b.d / 2 + 2.5);
      for (let i = -yw / 2; i <= yw / 2; i += 0.7) { const px = cx + (fz ? i : fx * 2.3), pz = cz + (fx ? i : fz * 2.3); if (onRoad(px, pz, 1) || doorBlocked24(px - 0.1, px + 0.1, pz - 0.1, pz + 0.1)) continue; const p = box(0.15, 0.9, 0.15, 0xfafafa, px, 0.45, pz, world); p.userData.noOutline = true; }
    }
  });
  // street furniture: benches, bus stops, newspaper boxes, flyers
  seedS = 999; let k = 0;
  for (const [x1, z1, x2, z2] of ROADS) { const vert = x1 === x2, len = vert ? Math.abs(z2 - z1) : Math.abs(x2 - x1);
    for (let t = 22; t < len - 10; t += 37) { const sd = (k++ % 2) ? 1 : -1, off = ROAD_W / 2 + 4.8; const x = vert ? x1 + sd * off : Math.min(x1, x2) + t, z = vert ? Math.min(z1, z2) + t : z1 + sd * off;
      if (onRoad(x, z, 0.5) || !freeSpot(x, z, 1.5, 1.5, 1, 0.3) || doorBlocked24(x - 1.6, x + 1.6, z - 1.6, z + 1.6)) continue; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = vert ? (sd > 0 ? -Math.PI / 2 : Math.PI / 2) : (sd > 0 ? Math.PI : 0); world.add(g);
      const r = srand(), mb = inDome(x, z);
      if (r < 0.35) { box(2.4, 0.15, 0.7, 0x8a5a30, 0, 0.6, 0, g); box(2.4, 0.6, 0.12, 0x8a5a30, 0, 1.0, -0.32, g); box(0.15, 0.6, 0.6, 0x333333, -1, 0.3, 0, g); box(0.15, 0.6, 0.6, 0x333333, 1, 0.3, 0, g); const s = signMesh([mb ? 'BENCH: TEMPORARY' : 'IN MEMORY OF A GOOD DAY'], 1.6, 0.25, { bg: '#fff', border: false }); s.position.set(0, 1.0, -0.25); g.add(s); }
      else if (r < 0.55) { box(0.1, 2.6, 0.1, 0x666666, -1.4, 1.3, 0, g); box(0.1, 2.6, 0.1, 0x666666, 1.4, 1.3, 0, g); box(3, 0.1, 1.4, 0x3060c0, 0, 2.6, -0.3, g); const s = signMesh(mb ? ['BUS STOP', 'SERVICE TEMPORARILY SUSPENDED'] : ['BUS STOP', 'NEXT BUS: SOMEDAY'], 2.6, 0.9, { bg: '#d8f0ff' }); s.position.set(0, 1.6, -0.9); g.add(s); }
      else if (r < 0.75) { box(0.7, 1.1, 0.6, mb ? 0x2050c0 : 0x2a8a5a, 0, 0.55, 0, g); const s = signMesh([mb ? 'DOME DAILY' : 'LANTERN LEDGER'], 0.68, 0.3, { bg: '#fff', border: false }); s.position.set(0, 0.9, 0.31); g.add(s); }
      else { box(0.15, 2.5, 0.15, 0x6a4a2a, 0, 1.25, 0, g); const s = signMesh(mb ? pick([['HOLD THAT NOTE!', 'AUDITIONS: DOWN THE PIPES'], ['LOST: SUN HAT', 'ANSWERS TO "THE SWARM"'], ['TOWN MEETING', 'EVERY MORNING']]) : pick([['LOST: ONE SPROUT', 'HOPS. ANSWERS TO "HEY"'], ['GLIMMERS FOUND?', 'ASK SCOUT'], ['FLOW PROS', 'I GOT A GUY. THE GUY IS ME.']]), 1.4, 1.0, { bg: '#fff8d0' }); s.position.set(0, 2.0, 0.1); g.add(s); }
    } }
}
// ---------- ambient cast lines (proximity, honks, crashes) ----------
const IDLE_LINES = {
  zeke: ['Is the camera still on?', 'It works on my machine.', 'Pushing 0.48. Any minute.'], beef: ['Woof. (TRANSLATION: "Pate.")', 'Woof. (TRANSLATION: "Go to bed.")'],
  june: ['A slow day is still a good day.', "That's going in the incident report.", 'Go water yourself.'], vern: ['We walk at this establishment.', 'Air is free.', 'Two stars.'],
  gary: ['(Gary nods once.)', '(Gary picks up the mop.)'], brick: ['Bro.', 'Half up front, bro.', 'My wife is real. Gary has met her.'],
  glenn: ['Next question.', 'Temporarily.', 'The fourth election this week.'], mort: ['Hello, meat.', 'I know how it ends.', 'MORT: STILL ALIVE. HOW TEDIOUS.'],
  kael: ["I'm early. You're late.", 'Four hundred and twelve. Four hundred and thirteen.'], cache: ['Bzzt.', 'It is not stealing. It is training.', 'Please rate this response.'],
  trish: ["Don't make me turn this Yukon around.", 'DIANE! ...She says hi.'], todd: ["Halt. Mayor's orders. I think.", 'Nobody goes up. That is the whole job.'],
  will: ['Let me just push this first.', 'That was a feature, not a bug.'], erin: ['Nice and steady.', 'A slow day is still a good day.'],
  marcus: ["Bro. I've got a guy. The guy is me.", 'Built different, bro.', 'Read my reviews, bro.'], derek: ['Yep.', 'I drive the van.', 'Van.'],
  louie: ['WOOF.', 'IS IT PATE TIME?', '*ZOOM ZOOM ZOOM*'], bottie: ['CLANK CLANK.', 'HELLO. I AM HERE TO HELP.', 'SMILE.EXE COMPLETE.'],
  merv: ['...Oh. Hello, small ones.', 'I am awake, you know.'], hank: ['Roads are quiet.', 'Evening. Mind the boulder.', 'Stay on the dirt.'],
  pappy: ['When I was your size this town was three tents and a dream.', 'Bread. Home.'], volt: ['Chat is air free.', 'Eleven viewers. Use code ZEKE.'],
  soggy: ['I forgot I could stand.', 'The lake is wet. I checked.'],
};
const HONK_LINES = { zeke: 'It is NOT a bug!', june: 'Incident report. You. Especially the horn.', vern: 'Horns: would not recommend.', brick: 'Bro. Honking is half up front.', glenn: 'No comment. Temporarily.', mort: 'Honk all you like, meat. I know how it ends.', kael: 'One honk. I counted it.', cache: 'Bzzt. Honk logged.', trish: 'DO NOT make me turn this Yukon around!', todd: 'Is that allowed? I don\'t know what\'s allowed.', marcus: 'Bro! That\'s reportable, bro.', derek: 'Huh.', erin: 'Erin is not having it.', louie: 'BORK!', bottie: 'ERROR 404: DIGNITY.', hank: '...That a boulder question?', pappy: 'Speak up. No, not that much.', merv: 'I have forgotten who asked me.', will: 'Who approved that PR?', gary: '(Gary looks at the horn. Gary looks at you.)', volt: 'Chat loved that.', soggy: 'I am a king. Briefly.' };
let ambT = 0;
function ambientCast(dt) {
  ambT -= dt; if (ambT > 0 || mode !== 'play' || MS) return;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
  for (const id in NPCS) { const n = NPCS[id]; if (!n.rig.root.visible) continue; const d = dist2(px, pz, n.x, n.z);
    if (d < 100 && (n.lastIdle || 0) < T - 25) { n.lastIdle = T; ambT = 6; const L = IDLE_LINES[id]; if (L) { say(id, pick(L), 2.2); rigAct(n.rig, 'talk', 1.6); } return; } }
}
function honkReact() {
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z; let best = null, bd = 400;
  for (const id in NPCS) { const n = NPCS[id]; if (!n.rig.root.visible) continue; const d = dist2(px, pz, n.x, n.z); if (d < bd) { bd = d; best = n; } }
  if (best) { rigAct(best.rig, 'angry', 1.8); say(best.id, HONK_LINES[best.id] || 'Hey!', 2); return; }
  for (const p of PEDS) if (p.down <= 0 && dist2(px, pz, p.x, p.z) < 225) { rigAct(p.rig, 'angry', 1.5); floatT = 0; floatLine(p.P.name, pick(['Hey! I\'m walking here. Temporarily.', 'Was that for me?', 'Chat, did you hear that?'])); return; }
}
function crashReact() {
  const px = car.x, pz = car.z;
  for (const id in NPCS) { const n = NPCS[id]; if (n.rig.root.visible && dist2(px, pz, n.x, n.z) < 625) { rigAct(n.rig, 'angry', 1.5); if (Math.random() < 0.5) say(id, pick({ june: ["That's going in the incident report."], vern: ['One star. For you.'], brick: ['Bro. I\'m invoicing that.'], glenn: ['That fence was temporary anyway.'], mort: ['Saw that coming, meat.'], marcus: ['Bro, I had money on that.'], hank: ['You\'re gravel.'], pappy: ['In my day we crashed into goats.'], erin: ['Nope.'], derek: ['Well. That is a thing.'] }[id] || ['Oof.']), 1.8); return; } }
}
