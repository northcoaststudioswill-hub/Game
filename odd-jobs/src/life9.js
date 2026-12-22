// ===== life9.js (pass 9, round 3): more cast, crew and lore living in town =====
// - Lore regulars on the sidewalks: Linda (Pool Supply), a Bessie Watcher, a Guardian of the Light, a Slopverse Survivor, a Glimmer & Co. rep
// - The named locals (Triston, Scapula, Big Keith, Kyron Strains, Volt) now do their bit when you are near, and react to your stunts
// - Triston keeps your aura score
// - Glenn's goose problem: two flocks that graze, honk, chase you on foot and scatter from cars (cartoon, nobody gets hurt)
// - Lore vehicles in traffic: the Flow Pros van, the Channel Six van, Brick's delivery car, Glimmer & Co., the Patch Notes print car
// - A Channel Six field crew shows up to report on crowds you cause
// - The cast walk over and visit each other, talk, and walk home; day and night lines; Mort's clock chimes the hour
// - More cast pairs and more sidewalk chatter
const AI9 = { stats: { quirks: 0, honks: 0, goosed: 0, scatters: 0, visits: 0, news: 0, aura: 0, lore: 0 }, aura: 0, qT: 6, visitT: 25, visit: null, loreT: 0, hour: -1, todT: 0, prevAir: 0 };
const night9 = () => S.time < 6 || S.time > 19.5;
const bubbles9 = [];
function bubble9(p, txt, col, life) { const s = floatBubble8(p, txt, col); bubbles9.push({ s, p, t: life || 2.6 }); return s; }
function tickBubbles9(dt) {
  for (let i = bubbles9.length - 1; i >= 0; i--) { const b = bubbles9[i]; b.t -= dt; if (b.p) b.s.position.set(b.p.x, 3.4 + (2.6 - b.t) * 0.25, b.p.z);
    if (b.t <= 0) { scene.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); bubbles9.splice(i, 1); } }
}

// ---------- more sidewalk chatter and cast pairs ----------
CHAT8.push(
  ['Did you go to the Slopverse meeting?', 'It was Tuesday. I scrolled through it.'],
  ['Glimmer & Co. opened another one.', 'There are three in every place now.'],
  ['Somebody tried to name the lake creature.', 'Bessie Watch is going to be furious.'],
  ['My aura dropped forty points today.', 'Triston says that is a you problem.'],
  ['Did the Seep burp again?', 'Nobody look at the drain.'],
  ['The Feed van went by.', "Don't get up. You never do."],
  ['Linda got the lake in the divorce.', 'Divorced. Thriving. Hydrated.'],
  ['A goose took my sandwich.', "That's the Mayor's goose problem now."],
  ['Is Patch 0.48 out yet?', 'Any minute. For two years.'],
  ['Five bucks in the Swear Jar today.', 'Which word?'],
  ['Did Hank name another boulder?', 'Gerald the Third. He was here first.'],
  ['Is the warm rock still warm?', 'Big Merv says do not ask.'],
  ['Vern rated the sunset.', 'Let me guess. Two stars.'],
  ['Scapula said my jaw is a four.', 'Out of what?'],
  ['Big Keith is live again.', 'Sorry. It is live.'],
  ['The sprouts got into my shoes.', 'They eat socks. Shoes are next.']
);
PHONE8.push("No, Mom, the Dome is fine. Temporarily.", "I'm at Brick's. Yes, half up front.", "They put the sprouts on Channel Six.", "Hold on, a goose is looking at me.", "Bessie Watch says not to say her name on the phone.");
CONVOS.push(
  ['glenn', 'kael', [['Kael. Did we file the Dome?', 'In triplicate, Mayor. Temporarily.'], ['Any questions from the press?', 'Next question, sir. You trained me.'], ['How many geese today?', 'Forty, sir. Same as yesterday. Different geese.']]],
  ['vern', 'kael', [['Kael. Two stars for your filing system.', 'I filed your review, Vern. Under fiction.'], ['Do you walk here?', 'I walk everywhere, Vern. It is in the bylaws.']]],
  ['june', 'beef', [['Beef. Out of the zucchini.', 'Woof. (TRANSLATION: "2 for 1.")'], ['Good boy. Incident report later.', 'Woof. (TRANSLATION: "Pate.")']]],
  ['zeke', 'beef', [['Beef, did you eat the patch notes?', 'Woof. (TRANSLATION: "Yes. 0.48 is in me.")'], ['Who is a good QA tester?', 'Woof. (TRANSLATION: "Not you.")']]],
  ['erin', 'louie', [['Louie. Leave the sprouts alone.', '(Louie zooms in a full circle.)'], ['Who dug up the tulips?', '(Louie looks straight at Will.)']]],
  ['will', 'louie', [['Louie, I pushed straight to main.', '(Louie stares. It is a look of judgment.)'], ['Zoomies after dinner?', '(Louie is already gone.)']]],
  ['derek', 'bottie', [['Bottie. Rate my parking.', 'ONE TRY. FIVE STARS. CLANK.'], ['Want a ride in the van?', 'I AM NOT VAN-COMPATIBLE.']]]
);
for (let i = CONVOS.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [CONVOS[i], CONVOS[j]] = [CONVOS[j], CONVOS[i]]; }

// ---------- lore regulars ----------
const GLOW9 = new THREE.MeshLambertMaterial({ color: 0xffe08a, emissive: 0xffc040, emissiveIntensity: 0 });
const ROLE9 = {
  linda: { name: 'LINDA', side: 'PL', look: { top: 0x30c8e0, bot: 0xf0f0f0, hc: 0xe8b060, hair: 'long', shades: 1 } },
  guardian: { name: 'GUARDIAN OF THE LIGHT', side: 'PL', look: { top: 0xf0e0a0, bot: 0x6a5a3a, hc: 0x8a6a40, hat: 'wide', hatc: 0xc0a040 } },
  survivor: { name: 'SLOPVERSE SURVIVOR', side: 'PL', look: { top: 0x6a6a7a, bot: 0x3a3a4a, hc: 0x3a2a1a } },
  bessie: { name: 'BESSIE WATCHER', side: 'PL', look: { top: 0x5a7a4a, bot: 0x4a4a3a, hc: 0x9a7a5a, hat: 'cap', hatc: 0x3a5a2a, beard: 1 } },
  glimmer: { name: 'GLIMMER & CO. REP', side: 'MB', look: { top: 0xffd866, bot: 0x2a2a3a, hc: 0x2a1a10, vest: 0xe0b040, acc: ['clipboard'] } },
};
const QUIRK9 = {
  TRISTON: { col: '#b88aff', acts: ['shrug', 'talk'], lines: ['Your aura is loud. Turn it down.', 'Aura check. Hold still. ...Oof.', 'Breathe in. Breathe out. Plus one.', 'That outfit is minus ten aura. Sorry.'], bub: ['+1 AURA', '-10 AURA', 'AURA: PENDING'] },
  SCAPULA: { col: '#f0f0f0', acts: ['talk', 'shrug'], lines: null, bub: ['YOU ARE A FOUR', 'JAW: FOUR', 'SEE ME TUESDAY'] },
  'BIG KEITH': { col: '#9ab0ff', acts: ['talk'], lines: ['Sorry. It is live. Say hi to the K9K9 stream.', 'Chat, this is the guy. Sorry. Live.', 'Sorry. Sorry. It is still live.'], bub: ['LIVE', 'K9K9 • LIVE'], pose: 'phone' },
  'KYRON STRAINS': { col: '#70e0a0', acts: ['shrug', 'facepalm'], lines: ['Source? That is not a real speed.', 'Stale and unfit. You, I mean.', 'I would need to see the data. Twice.'], bub: ['SOURCE?', 'CITATION NEEDED'] },
  VOLT: { col: '#ff8a40', acts: ['dance', 'laugh'], lines: ['Chat saw that. Use code ZEKE.', 'Stream Cave is open. Air is free.', 'Do a jump. Do a jump. Chat says jump.'], bub: ['USE CODE ZEKE', 'LIVE • 3 VIEWERS'], pose: 'film' },
  LINDA: { col: '#30e0ff', acts: ['laugh', 'dance'], lines: ['Divorced. Thriving. Hydrated.', 'He took the boat. I took the lake.', 'Pool Supply is open. The lake is mine.', 'They are putting my lake back one bucket at a time.'], bub: ['DIVORCED. THRIVING.', 'POOL SUPPLY'] },
  'GUARDIAN OF THE LIGHT': { col: '#ffd866', acts: ['talk', 'shrug'], lines: ['A dim guardian spells peril.', 'Keep your lantern lit, traveler.', 'The light is a responsibility. And a fee.'], bub: ['STAY BRIGHT', 'A DIM GUARDIAN SPELLS PERIL'] },
  'SLOPVERSE SURVIVOR': { col: '#c0c0d0', acts: ['facepalm', 'shrug'], lines: ['Day three without the Feed. Day three.', 'Meetings are Tuesdays. Bring your thumb.', "I saw a video of a goose. I'm fine. I'm fine."], bub: ['DAY 3', 'MEETS TUESDAYS'] },
  'BESSIE WATCHER': { col: '#9ad070', acts: ['shrug', 'talk'], lines: ['Was that her? No. Log it anyway.', 'Nobody else names her. Only us.', 'Bessie Watch HQ. Sightings: zero. Hope: high.'], bub: ['SIGHTING? (NO)', 'NOBODY ELSE NAME HER'], pose: 'film' },
  'GLIMMER & CO. REP': { col: '#ffd866', acts: ['talk'], lines: ['Three in every place. You are standing in one.', 'Glimmer & Co. One. Two. Three.', 'We are opening a fourth. It counts as three.'], bub: ['THREE IN EVERY PLACE'] },
  'CARDIO GREG': { col: '#30e0a0', acts: ['cheer'], lines: ['Mile nine! Of one!', 'Hydrate! Not you. You are fine.'], bub: ['PR!'] },
  'H.O.A. DEBRA': { col: '#f0d8e0', acts: ['angry'], lines: ['Your car is not an approved color.', 'I have a form for that.'], bub: ['NOTICE PENDING'] },
};
function roadOnSide9(side, i) {
  const list = ROADS.filter(R => { const mx = (R[0] + R[2]) / 2; return side === 'PL' ? mx > 40 : mx < -30; });
  return (list.length ? list : ROADS)[(i * 5 + 1) % (list.length || ROADS.length)];
}
const _sp9 = spawnPeds;
spawnPeds = function (n) {
  _sp9(n);
  const roles = IS_TOUCH ? ['linda', 'guardian', 'glimmer'] : ['linda', 'guardian', 'survivor', 'bessie', 'glimmer'];
  roles.forEach((role, i) => {
    const D = ROLE9[role], R = roadOnSide9(D.side, i);
    const rig = makeRig(Object.assign({}, D.look)); world.add(rig.root);
    const ped = { rig, P: { name: D.name, line: '' }, road: R, vert: R[0] === R[2], sd: i % 2 ? -1 : 1, t: 0.15 + i * 0.17, dir: i % 2 ? -1 : 1, x: 0, z: 0, down: 0, vy: 0, fly: null, sp: role === 'bessie' ? 0.9 : 1.2, flee: 0, role9: role };
    if (role === 'linda') { const nd = cyl(0.09, 1.7, 0x30e0ff, 0, -0.9, 0.12, rig.armR); nd.rotation.x = 0.5; }
    if (role === 'guardian') { cyl(0.03, 0.5, 0x6a5a3a, 0, -0.95, 0.15, rig.armR); box(0.28, 0.34, 0.28, GLOW9, 0, -1.3, 0.15, rig.armR); }
    if (role === 'survivor') { const s = signMesh(['DAY 3'], 0.42, 0.2, { bg: '#ffffff', fg: '#3a3a4a', border: false }); s.position.set(-0.22, 0.85, 0.27); rig.torso.add(s); }
    if (role === 'bessie') { box(0.34, 0.14, 0.18, 0x1a1a1a, 0, 0.27, 0.38, rig.head); }
    pedPos(ped); PEDS.push(ped);
  });
};

// named locals do their bit when you are near
function quirk9(p, kind) {
  const Q = QUIRK9[p.P.name]; if (!Q) return false;
  p.q9 = T + 26; AI9.stats.quirks++;
  rigAct(p.rig, pick(Q.acts), 1.8);
  if (Q.pose && !p.s8) { p.rig.pose8 = Q.pose; p.pose9 = T + 4; }
  let line = Q.lines ? pick(Q.lines) : null, bub = pick(Q.bub);
  if (p.P.name === 'SCAPULA') { const n = car ? clamp(Math.round((car.hp || 100) / 11), 1, 9) : 4; line = pick([`Your parking? A ${n}. Your jaw? A four.`, 'You are a four. With work, a four and a half.', `That bumper is a ${n}. The face is a four.`, 'Scapula\'s Jaw Clinic. Walk-ins welcome. You need it.']); }
  if (kind === 'stunt') { line = { TRISTON: 'PLUS ONE AURA. Do not let it go to your head.', SCAPULA: 'Landing? A seven. Jaw? Still a four.', 'KYRON STRAINS': 'Source? That jump is not peer reviewed.', VOLT: 'CHAT. CHAT. DID YOU SEE THAT.', 'BIG KEITH': 'Sorry, that was live. Sorry. That was sick.' }[p.P.name] || line; bub = { TRISTON: '+1 AURA', SCAPULA: 'LANDING: 7', 'KYRON STRAINS': 'SOURCE?', VOLT: 'CLIPPED' }[p.P.name] || bub; }
  if (kind === 'tool') { line = { TRISTON: 'Swinging that near me? Minus forty aura.', 'BIG KEITH': 'Sorry! Live! Do not swing that on the stream!', LINDA: 'Swing it at my ex. Not at me.', 'GUARDIAN OF THE LIGHT': 'Violence dims the light. Minus one lantern.' }[p.P.name] || line; bub = { TRISTON: '-40 AURA' }[p.P.name] || bub; }
  if (p.P.name === 'TRISTON') { const d = bub.startsWith('+') ? 1 : bub.startsWith('-') ? -parseInt(bub.slice(1), 10) || -1 : 0; if (d) { AI9.aura += d; AI9.stats.aura++; toast('AURA (TRISTON\'S COUNT): ' + (AI9.aura > 0 ? '+' : '') + AI9.aura, 1.8); } }
  bubble9(p, bub, Q.col);
  if (line && near8(p, 30)) { floatT = 0; floatLine(p.P.name, line); }
  return true;
}
function quirks9(dt) {
  for (const p of PEDS) if (p.pose9 && T > p.pose9) { p.pose9 = 0; if (!p.s8) p.rig.pose8 = null; }
  if (mode !== 'play' || IN7.room) return;
  // stunt landings get a reaction from whoever saw it
  const a = car && !P.onFoot ? (car.air || 0) : 0;
  if (AI9.prevAir > 1.0 && a === 0) { let best = null, bd = 45 * 45; for (const p of PEDS) { if (!free8(p) || !QUIRK9[p.P.name] || (p.q9 || 0) > T + 20) continue; const d = dist2(p.x, p.z, car.x, car.z); if (d < bd) { bd = d; best = p; } } if (best) quirk9(best, 'stunt'); }
  AI9.prevAir = a;
  // swinging a tool near a named local
  if (P.onFoot && W7.atkT > 0) for (const p of PEDS) { if (free8(p) && QUIRK9[p.P.name] && (p.q9 || 0) < T && dist2(p.x, p.z, P.x, P.z) < 64) { quirk9(p, 'tool'); break; } }
  if ((AI9.qT -= dt) > 0) return; AI9.qT = rand(7, 13);
  let best = null, bd = 22 * 22; const px = px8(), pz = pz8();
  for (const p of PEDS) { if (!free8(p) || !QUIRK9[p.P.name] || (p.q9 || 0) > T) continue; const d = dist2(p.x, p.z, px, pz); if (d < bd && lineClear(p.x, p.z, px, pz)) { bd = d; best = p; } }
  if (best) quirk9(best, 'idle');
}

// ---------- Glenn's goose problem ----------
const GOOSE_LINES9 = ['HONK.', 'HONK HONK. (TRANSLATION: "Next question.")', 'HISSSSS.', 'HONK. (TRANSLATION: "This is our lawn. Temporarily.")', 'HONK?! HONK!!'];
const GLENN_GOOSE9 = ['That is the goose problem. Next question.', 'Do not engage the geese. That is policy. Temporarily.', 'The geese have a permit. I did not sign it.', 'They outnumber the town council. And they vote.'];
const GEESE9 = [];
function makeGoose9() {
  const g = new THREE.Group(); const W = 0xf4f2ea, O = 0xf0a020;
  box(0.62, 0.42, 0.95, W, 0, 0.62, 0, g); box(0.4, 0.22, 0.3, W, 0, 0.72, -0.55, g);
  const neck = new THREE.Group(); neck.position.set(0, 0.74, 0.4); g.add(neck);
  box(0.15, 0.6, 0.15, 0x2a2a2a, 0, 0.3, 0, neck); box(0.22, 0.2, 0.3, 0x2a2a2a, 0, 0.62, 0.08, neck);
  box(0.12, 0.08, 0.2, O, 0, 0.6, 0.3, neck); box(0.08, 0.06, 0.05, 0xffffff, 0, 0.65, 0.05, neck);
  const wl = new THREE.Group(); wl.position.set(-0.32, 0.72, 0); g.add(wl); box(0.08, 0.3, 0.75, 0xd8d6cc, -0.04, -0.1, 0, wl);
  const wr = new THREE.Group(); wr.position.set(0.32, 0.72, 0); g.add(wr); box(0.08, 0.3, 0.75, 0xd8d6cc, 0.04, -0.1, 0, wr);
  box(0.07, 0.42, 0.07, O, -0.15, 0.21, 0, g); box(0.07, 0.42, 0.07, O, 0.15, 0.21, 0, g);
  g.scale.setScalar(0.95); scene.add(g); return { g, neck, wl, wr };
}
function spawnGeese9() {
  const flocks = [{ x: -134, z: -26, n: IS_TOUCH ? 4 : 6 }, { x: 150, z: -170, n: IS_TOUCH ? 3 : 5 }];
  flocks.forEach((F, fi) => { const c = [F.x, F.z]; freeNear(c, 3); F.x = c[0]; F.z = c[1];
    for (let i = 0; i < F.n; i++) { const m = makeGoose9(), pt = [F.x + rand(-4, 4), F.z + rand(-4, 4)]; freeNear(pt, 1);
      GEESE9.push(Object.assign(m, { x: pt[0], z: pt[1], hx: F.x, hz: F.z, flock: fi, s: 'graze', t: rand(0, 4), tx: pt[0], tz: pt[1], y: 0, vy: 0, yaw: rand(0, 6.28), cd: 0, ph: rand(0, 6) })); } });
}
function honk9(G, line) { AI9.stats.honks++; bubble9(G, 'HONK!', '#ffffff', 1.6); if (line && near8(G, 26)) { floatT = 0; floatLine('GOOSE', pick(GOOSE_LINES9)); } }
function geese9(dt) {
  if (!GEESE9.length) return;
  const cx = camera.position.x, cz = camera.position.z, px = px8(), pz = pz8();
  const spd = car && !P.onFoot ? Math.abs(carSpeed(car)) : 0, play = mode === 'play' && !IN7.room;
  let glennNear = false;
  for (const G of GEESE9) {
    const far = dist2(G.x, G.z, cx, cz) > 130 * 130; G.g.visible = !far; if (far) continue;
    G.t -= dt; G.cd -= dt; G.ph += dt * 6;
    const dp = Math.sqrt(dist2(G.x, G.z, px, pz)); let sp = 0, flap = 0;
    if (play && G.y === 0 && !P.onFoot && dp < 2.6 && spd > 4) { G.s = 'fly'; G.vy = 8; G.t = 1.6; const a = Math.atan2(G.x - px, G.z - pz); G.tx = G.x + Math.sin(a) * 9; G.tz = G.z + Math.cos(a) * 9; AI9.stats.scatters++; honk9(G, true); }
    else if (play && G.s !== 'fly' && G.s !== 'flee' && !P.onFoot && dp < 10 && spd > 6) { G.s = 'flee'; G.t = 1.4; G.vy = 4; const a = Math.atan2(G.x - px, G.z - pz) + rand(-0.4, 0.4); G.tx = G.x + Math.sin(a) * 9; G.tz = G.z + Math.cos(a) * 9; AI9.stats.scatters++; if (Math.random() < 0.4) honk9(G, false); }
    else if (play && P.onFoot && G.s !== 'charge' && G.s !== 'fly' && G.cd <= 0 && (dp < 4.2 || (W7.atkT > 0 && dp < 7)) && !GEESE9.some(o => o.flock === G.flock && o.s === 'charge')) { G.s = 'charge'; G.t = 3.2; honk9(G, true); }
    else if (play && P.onFoot && G.s === 'graze' && dp < 9) { G.s = 'alert'; G.t = rand(1.5, 3); }
    switch (G.s) {
      case 'graze': if (G.t < 0) { G.t = rand(2, 6); G.tx = G.hx + rand(-5, 5); G.tz = G.hz + rand(-5, 5); if (blockedAt(G.tx, G.tz, 0.6)) { G.tx = G.x; G.tz = G.z; } } sp = 0.7; G.neck.rotation.x = Math.max(0, Math.sin(G.ph * 0.35)) * 1.1; break;
      case 'alert': G.neck.rotation.x = -0.15; G.yaw = lerpAng(G.yaw, Math.atan2(px - G.x, pz - G.z), dt * 5); G.tx = G.x; G.tz = G.z; if (G.t < 0) { G.s = 'graze'; if (Math.random() < 0.35) honk9(G, false); } break;
      case 'charge': G.tx = px; G.tz = pz; sp = 5.2; flap = 1; G.neck.rotation.x = 0.9;
        if (dp < 1.1 && P.onFoot) { const a = Math.atan2(px - G.x, pz - G.z); const nx = P.x + Math.sin(a) * 1.6, nz = P.z + Math.cos(a) * 1.6; if (!blockedAt(nx, nz, 0.5)) { P.x = nx; P.z = nz; } AI9.stats.goosed++; honk9(G, true); G.s = 'flee'; G.vy = 3; G.t = 1.2; G.cd = 9; G.tx = G.hx; G.tz = G.hz; if (P.rig) rigAct(P.rig, 'facepalm', 1); }
        else if (G.t < 0 || !P.onFoot) { G.s = 'graze'; G.cd = 6; G.t = 2; } break;
      case 'flee': sp = 6.5; flap = 1; if (G.t < 0) { G.s = 'graze'; G.t = rand(1, 3); } break;
      case 'fly': sp = 7; flap = 1.6; if (G.t < 0 && G.y === 0) { G.s = 'graze'; G.t = rand(2, 4); G.cd = 4; } break;
    }
    const dx = G.tx - G.x, dz = G.tz - G.z, d = Math.hypot(dx, dz);
    if (d > 0.3 && sp > 0) { const s = Math.min(d, sp * dt), nx = G.x + dx / d * s, nz = G.z + dz / d * s; if (!blockedAt(nx, nz, 0.4) || G.y > 1.5) { G.x = nx; G.z = nz; } else { G.tx = G.x; G.tz = G.z; } if (G.s !== 'alert') G.yaw = lerpAng(G.yaw, Math.atan2(dx, dz), dt * 8); }
    // stay near home: a goose that wanders off heads back
    if (G.s === 'graze' && dist2(G.x, G.z, G.hx, G.hz) > 30 * 30) { G.tx = G.hx; G.tz = G.hz; }
    if (G.vy || G.y > 0) { G.y += G.vy * dt; G.vy -= 16 * dt; if (G.y <= 0) { G.y = 0; G.vy = 0; } }
    const fl = flap ? Math.sin(G.ph * 4) * 0.9 * flap : 0.05; G.wl.rotation.z = -fl - (flap ? 0.3 : 0); G.wr.rotation.z = fl + (flap ? 0.3 : 0);
    G.g.position.set(G.x, G.y + (sp > 0 && G.y === 0 ? Math.abs(Math.sin(G.ph * 1.5)) * 0.06 : 0), G.z); G.g.rotation.y = G.yaw;
    if (G.flock === 0 && dp < 18) glennNear = true;
  }
  if (glennNear && play && NPCS.glenn && NPCS.glenn.rig.root.visible && !MS && (AI9.glennT = (AI9.glennT || 0) - dt) < 0 && dist2(NPCS.glenn.x, NPCS.glenn.z, px, pz) < 45 * 45) { AI9.glennT = 22; say('glenn', pick(GLENN_GOOSE9), 2.6); rigAct(NPCS.glenn.rig, 'facepalm', 1.6); }
}

// ---------- lore vehicles in traffic ----------
const LORE_VEH9 = [
  { id: 'flowpros', lines: ['FLOW PROS', 'PARKED IT IN ONE TRY'], bg: '#e88020', fg: '#1a1a1a', drv: 'FLOW PROS TRAINEE', honk: ['Flow Pros coming through! We have one van!', 'Bro! Content! Move!', 'Fully booked, bro. MOVE.'], hit: ['That is our ONLY van, bro!', 'Marcus is gonna make a video about this.'] },
  { id: 'ch6', lines: ['CHANNEL SIX', 'HAL & NIGEL • LIVE'], bg: '#58a8ff', fg: '#0a1830', drv: 'CH6 INTERN', dish: 1, honk: ['Press! Press! I think! I am an intern!', 'We are LIVE, get out of the shot!'], hit: ['That is going on the six o\'clock.', 'Nigel is going to hear about this.'] },
  { id: 'brick', lines: ["BRICK'S MARKET", 'HALF UP FRONT'], bg: '#20a0a8', fg: '#0a1a1a', drv: "BRICK'S COUSIN", honk: ['Bro. Half up front to pass me.', 'Delivery! Half of it!'], hit: ['Bro. You owe me half. Up front.'] },
  { id: 'glimmer', lines: ['GLIMMER & CO.', 'THREE IN EVERY PLACE'], bg: '#ffd866', fg: '#3a2a00', drv: 'GLIMMER COURIER', honk: ['I have three deliveries. All to the same place.'], hit: ['That was one of three! Now there are two!'] },
  { id: 'patch', lines: ['PATCH NOTES PRINT', '0.48 ANY MINUTE'], bg: '#e0a820', fg: '#1a1408', drv: 'PRINT SHOP GUY', honk: ['These patch notes are HOT. Move!', 'Zeke owes us for 0.47!'], hit: ['You smudged 0.48!'] },
];
function decorate9(c, L) {
  const g = new THREE.Group(); g.position.set(0, 2.25, 0); c.mesh.add(g);
  box(0.12, 0.5, 0.12, 0x2a2a2a, 0, -0.25, 0, g);
  const s = signMesh(L.lines, 2.8, 0.9, { bg: L.bg, fg: L.fg }); s.position.set(0, 0.35, 0); s.rotation.y = Math.PI / 2; g.add(s);
  if (L.dish) { const d = cyl(0.55, 0.1, 0xe0e0e0, 0, 0.95, -0.9, g); d.rotation.x = 0.7; }
  c.lv9 = L.id; c.pers8 = 'calm'; c.drv8 = L.drv; c.honkL9 = L.honk; c.hitL9 = L.hit; c.rageL9 = L.honk; c.dec9 = g; AI9.stats.lore++;
}
function loreTraffic9(dt) {
  if ((AI9.loreT -= dt) > 0) return; AI9.loreT = 4;
  const want = LORE_VEH9.slice(0, IS_TOUCH ? 3 : 5), cx = camera.position.x, cz = camera.position.z;
  for (const L of want) {
    if (TRAFFIC.some(c => c.lv9 === L.id && !c.dead5)) continue;
    const c = TRAFFIC.find(q => !q.lv9 && !q.dead5 && !(q.rage8 > 0) && dist2(q.x, q.z, cx, cz) > 60 * 60) || (!AI9.loreInit ? TRAFFIC.find(q => !q.lv9 && !q.dead5) : null);
    if (c) decorate9(c, L);
  }
  AI9.loreInit = 1;
}

// ---------- the Channel Six field crew ----------
const NEWS9 = { on: false, t: 0, x: 0, z: 0, said: 0, rep: null, cam: null, lbl: null };
const NEWS_LINES9 = ["Live from the scene. Hal, it's a mess.", 'Witnesses describe it as "a lot."', "The Mayor's office says the scene is temporary.", 'Officer Todd is reportedly on his way. Reportedly.', 'Back to you, Nigel. Please. Take it back.', 'Vern has already given the scene two stars.', "We reached out to Flow Pros. They said, quote, 'Content, bro.'"];
function newsCrew9() {
  if (NEWS9.rep) return;
  NEWS9.rep = makeRig({ top: 0x58a8ff, bot: 0x2a2a3a, hc: 0x3a2a1a, tie: 0xffd000 }); NEWS9.cam = makeRig({ top: 0x3a3a3a, bot: 0x2a2a2a, hat: 'cap', hatc: 0x58a8ff });
  cyl(0.06, 0.32, 0x1a1a1a, 0, -1.0, 0.12, NEWS9.rep.armR); sph(0.1, 0x3a3a3a, 0, -0.82, 0.14, NEWS9.rep.armR);
  box(0.36, 0.34, 0.7, 0x1a1a1a, 0.55, 1.1, 0.1, NEWS9.cam.torso); box(0.18, 0.18, 0.12, 0x58a8ff, 0.55, 1.1, 0.5, NEWS9.cam.torso);
  NEWS9.lbl = labelSprite('CH6 LIVE', '#ff4040', 5.5); NEWS9.lbl.position.set(0, 4.0, 0); NEWS9.rep.root.add(NEWS9.lbl);
  scene.add(NEWS9.rep.root); scene.add(NEWS9.cam.root); NEWS9.rep.root.visible = NEWS9.cam.root.visible = false;
}
const _sg9 = startGawk8;
startGawk8 = function (x, z, kind, life) {
  const n = _sg9(x, z, kind, life);
  if ((n > 0 || kind === 'boom') && !NEWS9.on && mode === 'play' && !IN7.room) {
    newsCrew9(); const px = px8(), pz = pz8();
    for (let k = 0; k < 6; k++) { const a = Math.atan2(px - x, pz - z) + rand(-1.4, 1.4), pt = [x + Math.sin(a) * 11, z + Math.cos(a) * 11]; freeNear(pt, 1.4);
      if (!blockedAt(pt[0], pt[1], 1.2) && lineClear(x, z, pt[0], pt[1])) { Object.assign(NEWS9, { on: true, t: 24, x: pt[0], z: pt[1], said: 0, a }); AI9.stats.news++; break; } }
    if (NEWS9.on) { const r = NEWS9.rep.root, c = NEWS9.cam.root, f = Math.atan2(x - NEWS9.x, z - NEWS9.z) + Math.PI / 2;
      r.position.set(NEWS9.x, 0, NEWS9.z); c.position.set(NEWS9.x + Math.sin(f) * 3.2, 0, NEWS9.z + Math.cos(f) * 3.2);
      r.rotation.y = Math.atan2(c.position.x - r.position.x, c.position.z - r.position.z); c.rotation.y = r.rotation.y + Math.PI; r.visible = c.visible = true; }
  }
  return n;
};
function news9(dt) {
  if (!NEWS9.on) return;
  NEWS9.t -= dt; animRig(NEWS9.rep, dt, 0, T); animRig(NEWS9.cam, dt, 0, T);
  if ((NEWS9.said -= dt) < 0) { NEWS9.said = 5.5; rigAct(NEWS9.rep, 'talk', 2.5); if (mode === 'play' && dist2(NEWS9.x, NEWS9.z, px8(), pz8()) < 35 * 35) { floatT = 0; floatLine('CH6 FIELD REPORTER', pick(NEWS_LINES9)); } }
  if (NEWS9.t <= 0 || IN7.room) { NEWS9.on = false; NEWS9.rep.root.visible = NEWS9.cam.root.visible = false; }
}

// ---------- the cast visit each other ----------
const VISITS9 = [
  ['vern', 'glenn', [['Mayor. The Dome flickered on my shift.', 'It does that. Temporarily.', 'Two stars, Glenn.'], ['Glenn. Your geese walked through my store.', 'Did they buy anything?', 'They walked. We walk here. Two stars.']]],
  ['vern', 'kael', [['Kael. I need to file a review of the town.', 'Form 2-B, Vern. Two stars, I assume.', 'You know me.']]],
  ['glenn', 'kael', [['Kael. What is on my schedule?', 'Geese. Then a press conference about geese.', 'Next question.']]],
  ['derek', 'bottie', [['Bottie. I parked it in one try.', 'LOGGED. FIVE STARS. CLANK CLANK.', 'Yep.']]],
  ['marcus', 'bottie', [['Bottie, bro. Collab?', 'COLLAB ACCEPTED. PLEASE RATE THIS COLLAB.', 'Five stars, bro. Content.']]],
  ['marcus', 'hank', [['Hank, bro. Need a drain looked at?', 'I need that boulder looked at.', 'Bro. That is a boulder.']]],
  ['june', 'zeke', [['Zeke. Your car leaked on my lettuce.', 'That is a known issue. It is in 0.48.', 'Incident report. Today.']]],
  ['trish', 'june', [['June, do you have car seats?', 'I have zucchini. 2 for 1.', 'I will take it.']]],
  ['erin', 'will', [['Will. Dinner. Not after one more push.', 'One more push.', 'Nice and steady, Will.']]],
  ['brick', 'gary', [['Gary. Inventory.', '(Gary counts one mop. Then nods.)', 'Perfect, bro. Half up front.']]],
  ['hank', 'pappy', [['Evening, Pappy.', 'In my day, evening was longer.', 'Stay on the dirt.']]],
];
function visitOK9(id) { const L = LV(), ns = nextStory(); return NPCS[id] && NPCS[id].rig.root.visible && !NOWANDER8[id] && id !== L.star && id !== L.raceGiver && id !== L.shopGiver && !(ns && ns.giver === id); }
function visits9(dt) {
  const V = AI9.visit, ok = mode === 'play' && !MS && !IN7.room;
  if (!V) {
    if (!ok || (AI9.visitT -= dt) > 0) return; AI9.visitT = rand(28, 50);
    const px = px8(), pz = pz8(), opts = [];
    for (const [a, b, lines] of VISITS9) { if (!visitOK9(a) || !NPCS[b] || !NPCS[b].rig.root.visible) continue; const A = NPCS[a], B = NPCS[b], ha = A.home8 || [A.x, A.z], hb = B.home8 || [B.x, B.z];
      const d = Math.hypot(ha[0] - hb[0], ha[1] - hb[1]); if (d < 5 || d > 95 || !lineClear(ha[0], ha[1], hb[0], hb[1])) continue;
      if (dist2(px, pz, ha[0], ha[1]) > 120 * 120 && dist2(px, pz, hb[0], hb[1]) > 120 * 120) continue; opts.push([a, b, lines]); }
    if (!opts.length) return; const [a, b, lines] = pick(opts);
    AI9.visit = { a, b, lines: pick(lines), ph: 'go', t: 110, k: 0 }; AI9.stats.visits++; return;
  }
  const A = NPCS[V.a], B = NPCS[V.b], W = A.w8 || (A.w8 = { wait: 0, go: false }); V.t -= dt;
  if (!ok || V.t < 0 || !A.rig.root.visible) { AI9.visit = null; return; }
  if (V.ph === 'go') {
    const hb = B.home8 || [B.x, B.z], a = Math.atan2(A.x - B.x, A.z - B.z), tx = B.x + Math.sin(a) * 1.7, tz = B.z + Math.cos(a) * 1.7;
    if (Math.hypot(A.x - tx, A.z - tz) < 1.2) { V.ph = 'talk'; V.k = 0; V.kt = 0; W.go = false; W.wait = 14; return; }
    if (!W.go && dist2(px8(), pz8(), A.x, A.z) > 36 && mode !== 'talk') { W.go = true; W.tx = tx; W.tz = tz; } else if (W.go) { W.tx = tx; W.tz = tz; }
    if (B.w8) { B.w8.go = false; B.w8.wait = Math.max(B.w8.wait, 3); }
  } else if (V.ph === 'talk') {
    W.go = false; W.wait = Math.max(W.wait, 2); if (B.w8) { B.w8.go = false; B.w8.wait = Math.max(B.w8.wait, 2); }
    A.rig.root.rotation.y = lerpAng(A.rig.root.rotation.y, Math.atan2(B.x - A.x, B.z - A.z), dt * 6); B.rig.root.rotation.y = lerpAng(B.rig.root.rotation.y, Math.atan2(A.x - B.x, A.z - B.z), dt * 6);
    if ((V.kt -= dt) < 0) {
      if (V.k >= V.lines.length) { V.ph = 'back'; W.wait = rand(1, 3); return; }
      const who = V.k % 2 ? V.b : V.a, n = NPCS[who], near = dist2(px8(), pz8(), n.x, n.z) < 28 * 28;
      if (near) say(who, V.lines[V.k], 2.4); rigAct(n.rig, n.rig.kind === 'human' ? pick(['talk', 'talk', 'shrug', 'laugh']) : 'cheer', 2); V.k++; V.kt = 2.6;
    }
  } else if (V.ph === 'back') { const h = A.home8; if (!h || Math.hypot(A.x - h[0], A.z - h[1]) < 3.5) AI9.visit = null; else if (!W.go && dist2(px8(), pz8(), A.x, A.z) > 36) { W.go = true; W.tx = h[0]; W.tz = h[1]; } }
}

// ---------- day and night ----------
const TOD9 = {
  night: { vern: ['Night shift. We walk. Quietly.', 'The moon gets two stars.'], gary: ['(Gary mops under a flickering light.)', '(Gary checks the cooler. Twice.)'], todd: ['Is there a curfew? I will look it up.', 'Nobody goes up. Especially at night.'],
    mort: ['Night. I know how it ends. Morning.'], hank: ['Evening.', 'Boulders sleep too. Gerald snores.'], glenn: ['The geese are asleep. Do not wake the geese. Next question.'],
    june: ['Closing up. The zucchini stays out. Nobody takes zucchini.'], marcus: ['After-hours call-out, bro. Double rate. Half up front.'], erin: ['Lantern light on the garden. Nice and steady.'], pappy: ['Back in my day, night was darker.'], zeke: ['Night build. It compiles. Do not touch it.'] },
  morning: { vern: ['Shift is over. Two stars for the sunrise.'], june: ['Fresh zucchini. 2 for 1. Again.'], marcus: ['Morning, bro. Content time.'], zeke: ['Coffee. Then 0.48. Then more coffee.'],
    glenn: ['Good morning, Mistake Bay. Temporarily.'], hank: ['Morning. Gerald moved an inch.'], erin: ['Morning! The sprouts ate a sock again.'], todd: ['Morning patrol. Everything is fine. Probably.'] },
};
const IDLE_BASE9 = {}; for (const k in IDLE_LINES) IDLE_BASE9[k] = IDLE_LINES[k].slice();
function tod9(dt) {
  if ((AI9.todT -= dt) < 0) { AI9.todT = 10; const set = night9() ? TOD9.night : (S.time >= 5 && S.time < 10) ? TOD9.morning : null;
    for (const k in IDLE_BASE9) IDLE_LINES[k] = set && set[k] ? IDLE_BASE9[k].concat(set[k], set[k]) : IDLE_BASE9[k];
    GLOW9.emissiveIntensity = night9() ? 1.4 : 0; }
  // Mort's clock chimes the hour
  const h = Math.floor(S.time);
  if (h !== AI9.hour) { if (AI9.hour >= 0 && mode === 'play' && !MS && NPCS.mort && NPCS.mort.rig.root.visible && dist2(NPCS.mort.x, NPCS.mort.z, px8(), pz8()) < 40 * 40) { say('mort', h === 0 ? 'BONG. Midnight. I knew it would be.' : 'BONG. ' + (h % 12 || 12) + " o'clock. Do not pick the minutes.", 2.6); rigAct(NPCS.mort.rig, 'shrug', 1.5); } AI9.hour = h; }
}

// ---------- hook it all in ----------
let geeseInit9 = false;
const _uhr9 = updateHR;
updateHR = function (dt) {
  _uhr9(dt);
  if (!geeseInit9) { geeseInit9 = true; spawnGeese9(); }
  quirks9(dt); geese9(dt); loreTraffic9(dt); news9(dt); visits9(dt); tod9(dt); tickBubbles9(dt);
};
const _dm9 = drawMinimap;
drawMinimap = function () {
  _dm9(); if (IN7.room) return;
  const px = px8(), pz = pz8(), W = mini.width, sc = 1.3;
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  if (NEWS9.on) { const x = NEWS9.x - px, z = NEWS9.z - pz; if (Math.abs(x) < 140 && Math.abs(z) < 140) { mg.fillStyle = '#58a8ff'; mg.fillRect(x - 3, z - 3, 6, 6); } }
  mg.restore();
};
window.__oj9 = { AI9, GEESE9, NEWS9, ROLE9, QUIRK9, VISITS9, LORE_VEH9, quirk9, startGawk8: (x, z, k, l) => startGawk8(x, z, k, l), spawnGeese9 };
