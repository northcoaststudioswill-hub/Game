// ===== ai8.js (pass 8): the town comes alive. =====
// Pedestrians now: chat in pairs, take calls, jaywalk, gather to film wrecks, help each other up, call Todd on you,
// go home at night. New regulars: CARDIO GREG (jogger), DOG GUY + BISCUIT, CLIPZ (streamer who follows you),
// H.O.A. DEBRA (writes lawn-parking citations), a Re-Elect Glenn volunteer. Drivers have personalities, yield to
// people in the road, pull over for sirens and sometimes road-rage after you hit them. The cast steps around near
// their spots, turns to look at you and reacts when you swing a tool near them.
const AI8 = { ev: [], t: 0, brainT: 1, chatT: 2, phoneT: 3, crossT: 4, nightT: 2, toolT: 0, prevAir: 0, citeT: 20, rageN: 0, calls: 0, stats: { chats: 0, crosses: 0, gawks: 0, calls: 0, rages: 0, helps: 0, cites: 0, home: 0 } };
const CHAT8 = [
  ['Did you see the Dome flicker last night?', 'It does that. Temporarily.'],
  ['Vern gave my lawn two stars.', 'He gave the sun two stars.'],
  ['Flow Pros came out to my place.', 'Did Derek park it in one try?'],
  ['Is Brick\'s still half up front?', 'Everything is half up front.'],
  ['My sprinkler\'s been on since Tuesday.', 'Call Marcus. He\'s got a guy.'],
  ['Channel Six said rain.', 'Nigel said that. Hal didn\'t confirm.'],
  ['Who keeps hitting the hydrants?', 'It\'s always the hatchback.'],
  ['You going to the block party?', 'If the gate\'s open.'],
  ['Have you seen Kevin Two lately?', 'Looking well. Spinning.'],
  ['I tried the BLUE slushie.', 'Can you feel your teeth yet?'],
  ['Gary waved at me today.', 'No he didn\'t.'],
  ['Zeke says the patch is basically done.', 'He said that last summer.'],
  ['I heard Mort knows how it ends.', 'How what ends?'],
  ['Todd gave me a warning for walking.', 'Fast or slow?'],
  ['Gas-N-Go has a new employee of the month.', 'It\'s still 1998 in there.'],
  ['Bottie said my outfit is a 404.', 'Bottie says that about everything.'],
  ['Louie got out again.', 'He\'s at the pâté place. He\'s always at the pâté place.'],
  ['Erin redid the whole garden.', 'Of course she did. It looks incredible.'],
  ['Will merged something and the streetlights changed color.', 'That was a feature.'],
  ['June wrote me up for loitering.', 'Were you loitering?'],
  ['The H.O.A. sent me a letter about my letter box.', 'Debra?', ],
  ['Pappy says this was all three tents once.', 'And a dream. He always says the dream.'],
];
const PHONE8 = ['Hold on, I\'m in the group chat.', 'Sorry. My mom\'s calling. She calls a lot.', 'I\'m on hold with the H.O.A.', 'No, YOU hang up.', 'Vern is reviewing my voicemail.', 'It\'s the Dome. It wants to talk about my car\'s warranty.'];
const GAWK8 = ['Is that a Flow Pros van? No? Oh.', 'Posting this. Hashtag Mistake Bay.', 'Vern\'s gonna give that one star.', 'Somebody call Marcus.', 'That\'s coming out of the town budget. Temporarily.', 'Channel Six is gonna LOVE this.', 'Nobody tell Todd.', 'Do it again!', 'My insurance just flinched.', 'I came out in my slippers for this.'];
const GAWK8_PORTA = ['OH NO. Not Gary\'s office.', 'Smell-O-Vision is REAL.', 'I can taste it. Why can I taste it?', 'Flow Pros is gonna need two trucks.'];
const WIT8 = ['Hello? Todd? It\'s happening again.', 'Yes, I\'d like to report a hatchback.', 'Todd, it\'s me. From the porch. Yes, THAT porch.', 'Mayor Glenn\'s office? It\'s an emergency. Temporarily.', 'Is this the non-emergency line? It\'s kind of an emergency.'];
const WIT8_DONE = ['Todd says he\'s "on his way." He sounded like he was eating.', 'Okay. Todd is coming. Probably.', 'They put me through to Todd\'s voicemail. It\'s Todd singing.'];
const WIT8_CANCEL = ['...Never mind. They left.', 'Hello? Todd? Todd\'s at lunch.', 'I lost signal. It\'s the Dome.'];
const HELP8 = ['You okay, buddy?', 'Walk it off. I\'m here.', 'Want me to call Flow Pros? For your back?', 'Here, take my hand. Don\'t take my wallet.'];
const CLIP8 = ['CHAT. CHAT. LOOK.', 'Clip that!', 'We\'re live! Eleven viewers!', 'Say hi to chat!', 'Do a flip! Chat wants a flip!', 'This is the Odd Jobs maniac, chat!', 'Chat says your hat is mid.'];
const HOA8 = ['That\'s a lawn. You parked on a LAWN.', 'Section four, paragraph nine.', 'I\'m writing this up. In pen.', 'Grass is for looking at.'];
const SIGN8 = ['RE-ELECT GLENN!', 'Glenn: a mayor! Currently!', 'Honk for Glenn! Don\'t actually honk.', 'Glenn: he\'s there.'];
const DOG8 = ['Biscuit, NO.', 'He\'s friendly! He\'s not friendly.', 'Biscuit wants to say hi. Biscuit wants your sandwich.', 'Sorry. He thinks you\'re a mailman.'];
const DRIVERS8 = ['A NEIGHBOR (SEDAN)', 'A NEIGHBOR (MINIVAN)', 'A COMMUTER', 'PIZZA GUY', 'RIDESHARE DRIVER', "SOMEBODY'S DAD", 'A RETIREE', 'DELIVERY DRIVER', 'A CROSSING GUARD (OFF DUTY)'];
const DRV8_HIT = ['My LEASE!', 'That\'s a rental! Wait, that\'s worse.', 'I just got this detailed!', 'You owe me a bumper!', 'I\'m calling my cousin. He\'s a lawyer. Sort of.', 'Was that a hatchback?! It\'s always the hatchback!'];
const DRV8_RAGE = ['Oh, you wanna go? Let\'s GO.', 'YOU SCRATCHED MY LEASE!', 'That\'s it. Road rage. I\'ve been saving it.', 'Come back here! I want your insurance info! AGGRESSIVELY!'];
const DRV8_CALM = ['...Okay. I\'m calm. I\'m breathing.', 'Not worth it. My therapist says it\'s not worth it.', 'I\'m late for pickleball anyway.'];
const DRV8_HONK = ['Get out of the ROAD!', 'Sidewalk\'s right there, pal!', 'Are you a pothole? MOVE.', 'I will wait. I will wait FOREVER.'];
const TOOL8 = {
  zeke: 'Is that a plunger? Is that MY plunger?', june: 'Put that down. Incident report.', vern: 'Swinging tools at a reviewer. One star.', brick: 'Bro, that\'s merch. Pay half.', glenn: 'Violence is temporary. Please stop.',
  mort: 'Swing all you like. I know how it ends.', todd: 'Is that a weapon? I need to look up if that\'s a weapon.', marcus: 'Bro, that\'s a pro tool. Respect it.', derek: 'Huh. Nice wrench.', erin: 'Not near my garden.',
  will: 'Did you push that to main?', pappy: 'In my day we fought with bread.', hank: 'Mind the boulder.', trish: 'Do NOT make me turn this Yukon around!', kael: 'Noted. Formally.', bottie: 'THREAT DETECTED. SMILE.EXE.',
  louie: 'WOOF? (Louie thinks it\'s a game.)', beef: 'WOOF.', volt: 'Chat saw that. Do it again.', soggy: 'Please. I am already wet.', cache: 'Bzzt. Tool logged.',
};
const NOWANDER8 = { bibi: 1, bobby: 1, byron: 1, hal: 1, nigel: 1, diane: 1, merv: 1 };
const night8 = () => S.time >= 22 || S.time < 5.5;
const px8 = () => P.onFoot ? P.x : car.x, pz8 = () => P.onFoot ? P.z : car.z;

// ---------- rig helpers: walking cast, head turns, phone poses ----------
const _ar8 = animRig;
animRig = function (r, dt, speed, t) {
  if (r && r.walk8 > 0 && !speed) speed = r.walk8;
  _ar8(r, dt, speed, t);
  if (!r || r.kind !== 'human') return;
  if (r.look8 != null && !r.act) r.head.rotation.y = lerp(r.head.rotation.y, r.look8, 0.5);
  if (r.pose8 === 'phone' || r.pose8 === 'film') {
    if (!r.phone8) { r.phone8 = box(0.14, 0.24, 0.04, 0x15151a, 0, -0.98, 0.16, r.armR); box(0.11, 0.18, 0.01, 0x7fd0ff, 0, 0, 0.025, r.phone8, { emissive: 0x3aa0ff, emissiveIntensity: 0.8 }); }
    r.phone8.visible = true;
    if (!r.act) { if (r.pose8 === 'phone') { r.armR.rotation.x = -1.25; r.armR.rotation.z = 0.35; r.head.rotation.x = 0.35; } else { r.armR.rotation.x = -1.75; r.armR.rotation.z = 0.1; r.head.rotation.x = -0.05; } }
  } else if (r.phone8) { r.phone8.visible = false; r.head.rotation.x = r.act ? r.head.rotation.x : 0; }
};

// ---------- sidewalk geometry ----------
function snapRoad8(p, x, z) {
  let best = null, bd = 1e9; const off = ROAD_W / 2 + 3.6;
  for (const R of ROADS) { const [x1, z1, x2, z2] = R, vert = x1 === x2;
    for (const sd of [-1, 1]) {
      let t, sx, sz;
      if (vert) { t = clamp((z - z1) / ((z2 - z1) || 1), 0, 1); sx = x1 + sd * off; sz = lerp(z1, z2, t); }
      else { t = clamp((x - x1) / ((x2 - x1) || 1), 0, 1); sx = lerp(x1, x2, t); sz = z1 + sd * off; }
      const d = Math.hypot(sx - x, sz - z); if (d < bd) { bd = d; best = { R, vert, sd, t, x: sx, z: sz }; } } }
  if (p && best) { p.road = best.R; p.vert = best.vert; p.sd = best.sd; p.t = best.t; }
  return best;
}
function roadDist8(x, z) { let bd = 1e9; for (const [x1, z1, x2, z2] of ROADS) { const vert = x1 === x2; const d = vert ? (z < Math.min(z1, z2) - 3 || z > Math.max(z1, z2) + 3 ? 1e9 : Math.abs(x - x1)) : (x < Math.min(x1, x2) - 3 || x > Math.max(x1, x2) + 3 ? 1e9 : Math.abs(z - z1)); if (d < bd) bd = d; } return bd; }

// ---------- extra regulars ----------
const ROLE8 = {
  jogger: { name: 'CARDIO GREG', look: { top: 0x30e0a0, bot: 0x2a2a3a, hc: 0x3a2a1a, hat: 'cap', hatc: 0xf04080 } },
  dog: { name: 'DOG GUY', look: { top: 0x8a6a4a, bot: 0x3a4a3a, hc: 0x6a4a2a, beard: 1 } },
  streamer: { name: 'CLIPZ', look: { top: 0xb040ff, bot: 0x1a1a24, hc: 0x101010, hat: 'cap', hatc: 0x30e0ff, acc: ['chain'] } },
  hoa: { name: 'H.O.A. DEBRA', look: { top: 0xf0d8e0, bot: 0x6a6a8a, hc: 0xd8c070, hair: 'long', acc: ['clipboard'] } },
  sign: { name: 'GLENN VOLUNTEER', look: { top: 0xb8a8e8, bot: 0x3a3a4a, hc: 0x4a3020, acc: ['sash'] } },
};
const _sp8 = spawnPeds;
spawnPeds = function (n) {
  _sp8(n);
  const roles = IS_TOUCH ? ['jogger', 'dog', 'streamer', 'hoa', 'sign'] : ['jogger', 'dog', 'streamer', 'hoa', 'sign', 'jogger'];
  roles.forEach((role, i) => {
    const D = ROLE8[role], R = ROADS[(i * 3 + 2) % ROADS.length];
    const rig = makeRig(Object.assign({}, D.look)); world.add(rig.root);
    const ped = { rig, P: { name: D.name, line: '' }, road: R, vert: R[0] === R[2], sd: i % 2 ? 1 : -1, t: 0.2 + i * 0.13, dir: i % 2 ? 1 : -1, x: 0, z: 0, down: 0, vy: 0, fly: null, sp: role === 'jogger' ? 4.4 : 1.3, flee: 0, role8: role };
    if (role === 'sign') { const s = signMesh(['RE-ELECT GLENN', 'TEMPORARILY'], 1.5, 0.8, { bg: '#b8a8e8', fg: '#2a2050' }); s.position.set(0, -1.75, 0.2); rig.armR.add(s); cyl(0.04, 1.2, 0x8a6a40, 0, -1.2, 0.18, rig.armR); }
    if (role === 'jogger') { box(0.68, 0.1, 0.66, 0xffffff, 0, 0.42, 0, rig.head); }
    if (role === 'dog') { const d = makeDog(0xc08040, 0xf0e0c0, false); d.root.scale.setScalar(0.75); scene.add(d.root); ped.dog8 = { rig: d, x: 0, z: 0, bark: 0 }; }
    pedPos(ped); if (ped.dog8) { ped.dog8.x = ped.x; ped.dog8.z = ped.z; }
    PEDS.push(ped);
  });
};

// ---------- ped states ----------
function setS8(p, k, o) { p.s8 = Object.assign({ k, t: 0 }, o || {}); }
function endS8(p) {
  const s = p.s8; if (!s) return; p.s8 = null; p.rig.pose8 = null; p.rig.look8 = null;
  if (s.lbl) { scene.remove(s.lbl); s.lbl.material.map.dispose(); s.lbl.material.dispose(); }
  if (s.partner && s.partner.s8 && s.partner.s8.partner === p) endS8(s.partner);
}
function rejoin8(p) { const b = snapRoad8(null, p.x, p.z); if (!b) { endS8(p); return; } p.rig.pose8 = null; setS8(p, 'rejoin', { tx: b.x, tz: b.z, b }); }
function moveTo8(p, tx, tz, sp, dt) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < 0.35) { animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z); return true; }
  const s = Math.min(d, sp * dt); p.x += dx / d * s; p.z += dz / d * s;
  p.rig.root.rotation.y = lerpAng(p.rig.root.rotation.y, Math.atan2(dx, dz), dt * 10); p.rig.root.position.set(p.x, 0, p.z); animRig(p.rig, dt, sp, T); return false;
}
function face8(p, x, z, dt) { p.rig.root.rotation.y = lerpAng(p.rig.root.rotation.y, Math.atan2(x - p.x, z - p.z), dt * 6); }
function near8(p, r) { return dist2(p.x, p.z, px8(), pz8()) < r * r; }
function free8(p) { return !p.s8 && !p.mood5 && p.down <= 0 && !(p.frz7 > 0) && p.rig.root.visible; }
function floatBubble8(p, txt, col) {
  const s = labelSprite(txt, col || '#ffd866', 5.5); s.position.set(p.x, 3.4, p.z); s.renderOrder = 18; scene.add(s); return s;
}
function tickS8(p, dt) {
  const s = p.s8; s.t += dt;
  // a speeding player car still bonks people standing around
  if (!P.onFoot && car && (car.y || 0) < 1.6 && dist2(p.x, p.z, car.x, car.z) < (car.r + 0.8) ** 2 && Math.hypot(car.vx, car.vz) > 3 && s.k !== 'home') { const vx = car.vx, vz = car.vz; endS8(p); bonkPed(p, vx, vz); return; }
  switch (s.k) {
    case 'rejoin': if (moveTo8(p, s.tx, s.tz, Math.max(p.sp, 1.6) * 1.2, dt) || s.t > 25) { const b = s.b; p.road = b.R; p.vert = b.vert; p.sd = b.sd; p.t = b.t; endS8(p); pedPos(p); p.rig.root.position.set(p.x, 0, p.z); } break;
    case 'chat': {
      const q = s.partner; if (!q || !q.s8 || q.s8.partner !== p) { endS8(p); break; }
      if (!s.lead && !s.ready) { if (moveTo8(p, s.tx, s.tz, p.sp * 1.1, dt) || s.t > 12) { s.ready = 1; s.t = 0; q.s8.t = 0; } break; }
      if (s.lead && !q.s8.ready) { face8(p, q.x, q.z, dt); animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z); break; }
      face8(p, q.x, q.z, dt); animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z);
      if (s.lead && !s.said && s.t > 0.8) { s.said = 1; if (near8(p, 26)) { floatT = 0; floatLine(p.P.name, s.line[0]); q.s8.reply = 2.4; } rigAct(p.rig, 'talk', 2); }
      if (s.reply > 0 && (s.reply -= dt) <= 0) { if (near8(p, 26)) { floatT = 0; floatLine(p.P.name, s.line[1]); } rigAct(p.rig, pick(['laugh', 'shrug', 'talk', 'facepalm']), 2); }
      if (s.t > s.dur) endS8(p); break; }
    case 'phone':
      p.rig.pose8 = 'phone'; animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z);
      if (!s.said && near8(p, 5) && P.onFoot) { s.said = 1; floatT = 0; floatLine(p.P.name, pick(PHONE8)); }
      if (s.t > s.dur) endS8(p); break;
    case 'cross': if (moveTo8(p, s.tx, s.tz, p.sp * 1.25, dt) || s.t > 14) { p.sd = -p.sd; endS8(p); pedPos(p); p.rig.root.position.set(p.x, 0, p.z); } break;
    case 'gawk': {
      const e = s.e; if (!e || e.t <= 0) { rejoin8(p); break; }
      if (!s.there) { s.there = moveTo8(p, s.tx, s.tz, 3.2, dt); if (s.t > 18) s.there = true; }
      else { face8(p, e.x, e.z, dt); p.rig.pose8 = 'film'; animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z);
        if ((s.act = (s.act || rand(1, 3)) - dt) < 0) { s.act = rand(2, 4); if (Math.random() < 0.35) rigAct(p.rig, pick(['cheer', 'shrug', 'facepalm', 'laugh']), 1.4); }
        if (!e.said && near8(p, 30)) { e.said = 1; floatT = 0; floatLine(p.P.name, pick(e.kind === 'porta' ? GAWK8_PORTA : GAWK8)); } }
      break; }
    case 'witness': {
      face8(p, px8(), pz8(), dt); p.rig.pose8 = 'phone'; animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z);
      const left = Math.max(0, 3.4 - s.t); if (s.lbl) { s.lbl.position.set(p.x, 3.5 + Math.sin(T * 6) * 0.1, p.z); if ((s.shown | 0) !== Math.ceil(left)) { s.shown = Math.ceil(left); } }
      if (HR.chase || IN7.room) { endS8(p); break; }
      if (!near8(p, 45)) { floatT = 0; floatLine(p.P.name, pick(WIT8_CANCEL)); endS8(p); break; }
      if (left <= 0) { AI8.calls++; AI8.stats.calls++; floatT = 0; floatLine(p.P.name, pick(WIT8_DONE)); toast('A NEIGHBOR CALLED IT IN. +HEAT', 1.6); chaos(16, 'witness'); endS8(p); setS8(p, 'phone', { dur: 2.5, said: 1 }); }
      break; }
    case 'help': {
      const q = s.q; if (!q) { endS8(p); break; }
      if (!s.there) { s.there = moveTo8(p, s.tx, s.tz, 2.8, dt); if (s.t > 10) s.there = true; }
      else { face8(p, q.x, q.z, dt); animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z); if (!s.said) { s.said = 1; rigAct(p.rig, 'shrug', 1.5); if (near8(p, 28)) { floatT = 0; floatLine(p.P.name, pick(HELP8)); } } }
      if (q.down <= 0 && s.t > 1.5) { AI8.stats.helps++; if (!q.mood5 && Math.random() < 0.5) rigAct(q.rig, 'cheer', 1.2); rejoin8(p); }
      else if (s.t > 14) rejoin8(p); break; }
    case 'follow': {
      const tx = px8(), tz = pz8(), d = Math.hypot(tx - p.x, tz - p.z);
      if (d > 38 || s.t > 16 || IN7.room) { floatT = 0; floatLine(p.P.name, d > 38 ? 'Chat, we lost them. Like and subscribe.' : 'Okay that\'s the stream. Smash that like.'); p.cool8 = 45; rejoin8(p); break; }
      if (d > 5.5) moveTo8(p, tx - (tx - p.x) / d * 5, tz - (tz - p.z) / d * 5, 4.2, dt); else { face8(p, tx, tz, dt); animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z); }
      p.rig.pose8 = 'film'; if ((s.say = (s.say || 1.5) - dt) < 0) { s.say = rand(4, 6); floatT = 0; floatLine(p.P.name, pick(CLIP8)); }
      break; }
    case 'cite': {
      if (!car || !P.onFoot || Math.hypot(car.vx, car.vz) > 2) { rejoin8(p); break; }
      const [fx, fz] = carFwd(car), tx = car.x - fz * 2.6, tz = car.z + fx * 2.6;
      if (!s.there) { s.there = moveTo8(p, tx, tz, 2.4, dt); if (s.t > 16) { rejoin8(p); break; } }
      else { face8(p, car.x, car.z, dt); animRig(p.rig, dt, 0, T); p.rig.root.position.set(p.x, 0, p.z);
        if (!s.wrote) { s.wrote = 1; s.w = s.t; rigAct(p.rig, 'talk', 2); floatT = 0; floatLine(p.P.name, pick(HOA8)); }
        if (s.t - s.w > 2.2) { const fine = Math.min(S.coins, 2); S.coins -= fine; AI8.stats.cites++; toast('H.O.A. CITATION: PARKED ON A LAWN.' + (fine ? ' -$' + fine : ''), 2); word7(car.x, 3, car.z, 'CITED!', '#ff7ad8'); AI8.citeT = 70; rejoin8(p); } }
      break; }
    case 'home': break;
  }
}
function startGawk8(x, z, kind, life) {
  const e = { x, z, kind, t: life || 14, said: 0 }; AI8.ev.push(e); let n = 0;
  for (const p of PEDS) { if (!free8(p) || p.role8 === 'jogger') continue; const d = Math.hypot(p.x - x, p.z - z); if (d < 13 || d > 48) continue;
    const a = Math.atan2(p.x - x, p.z - z) + rand(-0.5, 0.5), r = rand(7, 10), pt = [x + Math.sin(a) * r, z + Math.cos(a) * r]; freeNear(pt, 0.8);
    if (!lineClear(p.x, p.z, pt[0], pt[1])) continue; setS8(p, 'gawk', { e, tx: pt[0], tz: pt[1] }); n++; AI8.stats.gawks++; if (n >= 6) break; }
  return n;
}
function witness8(x, z) {
  if (HR.chase || IN7.room || mode !== 'play' || (MS && MS.m.noHR)) return;
  if (PEDS.some(p => p.s8 && p.s8.k === 'witness')) return;
  let best = null, bd = 30 * 30;
  for (const p of PEDS) { if (!free8(p) || p.role8 === 'jogger' || p.role8 === 'streamer') continue; const d = dist2(p.x, p.z, x, z); if (d > 36 && d < bd && lineClear(p.x, p.z, x, z)) { bd = d; best = p; } }
  if (!best || Math.random() < 0.35) return;
  setS8(best, 'witness'); best.s8.lbl = floatBubble8(best, 'CALLING TODD...', '#ff9a3a'); floatT = 0; floatLine(best.P.name, pick(WIT8));
}
// bonks: the victim's friends react, someone may come help, someone may call it in
const _bk8 = bonkPed;
bonkPed = function (p, vx, vz) {
  const wasCalling = p.s8 && p.s8.k === 'witness'; if (p.s8) endS8(p);
  _bk8(p, vx, vz);
  if (wasCalling) { floatT = 0; floatLine(p.P.name, 'MY PHONE!'); }
  if (p.role8 === 'streamer') { floatT = 0; floatLine(p.P.name, 'CONTENT!! Chat, did you SEE that?!'); }
  if (mode !== 'play') return;
  // a passer-by may come to help first (before anyone grabs a phone), then someone may call it in
  if (Math.random() < 0.6) { let h = null, hd = 15 * 15; for (const q of PEDS) { if (q === p || !free8(q) || q.role8 === 'jogger') continue; const d = dist2(q.x, q.z, p.x, p.z); if (d < hd && lineClear(q.x, q.z, p.x, p.z)) { hd = d; h = q; } }
    if (h) { const a = Math.atan2(h.x - p.x, h.z - p.z), pt = [p.x + Math.sin(a) * 1.4 + (vx || 0) * 0.25, p.z + Math.cos(a) * 1.4 + (vz || 0) * 0.25]; setS8(h, 'help', { q: p, tx: pt[0], tz: pt[1] }); } }
  witness8(p.x, p.z);
};
// getting up somewhere off the sidewalk: walk back instead of snapping
const _pgu8 = pedGetUp;
pedGetUp = function (p) {
  const b = snapRoad8(null, p.x, p.z); const off = b ? Math.hypot(b.x - p.x, b.z - p.z) : 0;
  if (b && off > 1.2 && off < 60) { p.road = b.R; p.vert = b.vert; p.sd = b.sd; p.t = b.t; }
  _pgu8(p);
  if (!p.mood5 && off > 1.2 && off < 60) setS8(p, 'rejoin', { tx: b.x, tz: b.z, b });
};
const _boom8 = boomAt; boomAt = function (x, z, big) { _boom8(x, z, big); if (!IN7.room) startGawk8(x, z, 'boom', big ? 16 : 11); };
const _tp8 = tipPorta; tipPorta = function (o, fx, fz) { const was = o.tipped; _tp8(o, fx, fz); if (!was && o.tipped) startGawk8(o.x, o.z, 'porta', 14); };

// brains: start little moments around the player
function brains8(dt) {
  AI8.ev = AI8.ev.filter(e => (e.t -= dt) > 0);
  if (IN7.room) return;
  const cx = px8(), cz = pz8(), nearFree = PEDS.filter(p => free8(p) && dist2(p.x, p.z, cx, cz) < 110 * 110 && p.role8 !== 'jogger');
  const count = k => PEDS.reduce((a, p) => a + (p.s8 && p.s8.k === k ? 1 : 0), 0);
  if ((AI8.chatT -= dt) < 0) { AI8.chatT = rand(1.5, 3);
    if (count('chat') < 4) for (const p of nearFree) { if (p.role8) continue; const q = nearFree.find(o => o !== p && !o.role8 && !o.s8 && o.road === p.road && o.sd === p.sd && dist2(o.x, o.z, p.x, p.z) < 196);
      if (q) { const line = pick(CHAT8), dur = rand(7, 11), d = Math.hypot(q.x - p.x, q.z - p.z) || 1; setS8(p, 'chat', { partner: q, line, dur, lead: 1 }); setS8(q, 'chat', { partner: p, line, dur, tx: p.x + (q.x - p.x) / d * 1.4, tz: p.z + (q.z - p.z) / d * 1.4 }); AI8.stats.chats++; break; } } }
  if ((AI8.phoneT -= dt) < 0) { AI8.phoneT = rand(2.5, 5); if (count('phone') < 3 && nearFree.length) { const p = pick(nearFree); if (!p.role8 || p.role8 === 'hoa') setS8(p, 'phone', { dur: rand(4, 8) }); } }
  if ((AI8.crossT -= dt) < 0) { AI8.crossT = rand(3, 6);
    if (count('cross') < 2 && !night8() && nearFree.length) { const p = pick(nearFree); if (p.role8 !== 'streamer') { const [x1, z1, x2, z2] = p.road, off = ROAD_W / 2 + 3.6;
      const tx = p.vert ? x1 - p.sd * off : lerp(x1, x2, p.t), tz = p.vert ? lerp(z1, z2, p.t) : z1 - p.sd * off; setS8(p, 'cross', { tx, tz }); AI8.stats.crosses++; } } }
  // keep the neighborhood around you lived in: people far away walk back on somewhere you are not looking
  if ((AI8.popT = (AI8.popT || 0) - dt) < 0) { AI8.popT = 0.6;
    const cam = camera.position, cfx = cx - cam.x, cfz = cz - cam.z, cl = Math.hypot(cfx, cfz) || 1;
    const far = PEDS.filter(p => !p.s8 && !p.mood5 && p.down <= 0 && !(p.frz7 > 0) && dist2(p.x, p.z, cx, cz) > 130 * 130);
    if (far.length) { const p = pick(far);
      for (let k = 0; k < 14; k++) { const R = pick(ROADS), t = Math.random(), sd = Math.random() < 0.5 ? -1 : 1, off = ROAD_W / 2 + 3.6;
        const x = R[0] === R[2] ? R[0] + sd * off : lerp(R[0], R[2], t), z = R[0] === R[2] ? lerp(R[1], R[3], t) : R[1] + sd * off, d = Math.hypot(x - cx, z - cz);
        if (d < 38 || d > 95 || blockedAt(x, z, 0.5)) continue; const dot = ((x - cam.x) * cfx + (z - cam.z) * cfz) / (Math.hypot(x - cam.x, z - cam.z) * cl || 1);
        if (dot > 0.45 && d < 75) continue; p.road = R; p.vert = R[0] === R[2]; p.sd = sd; p.t = t; pedPos(p); p.rig.root.position.set(p.x, 0, p.z); if (p.dog8) { p.dog8.x = p.x; p.dog8.z = p.z; } AI8.stats.moved = (AI8.stats.moved || 0) + 1; break; } }
  }
  // regulars
  for (const p of PEDS) {
    p.cool8 = (p.cool8 || 0) - dt;
    if (p.role8 === 'streamer' && free8(p) && p.cool8 < 0 && P.onFoot && near8(p, 18)) setS8(p, 'follow');
    if (p.role8 === 'sign' && free8(p) && near8(p, 10) && p.cool8 < 0) { p.cool8 = 14; floatT = 0; floatLine(p.P.name, pick(SIGN8)); rigAct(p.rig, 'cheer', 1.2); }
    if (p.role8 === 'jogger' && free8(p) && near8(p, 6) && p.cool8 < 0) { p.cool8 = 20; floatT = 0; floatLine(p.P.name, pick(['Mile six. Personal best. Don\'t talk to me.', 'On your left!', 'Cardio is a lifestyle.', 'Can\'t stop. Heart rate.'])); }
  }
  // H.O.A.: parked on a lawn while you walk around
  AI8.citeT -= dt;
  if (AI8.citeT < 0 && P.onFoot && car && Math.hypot(car.vx, car.vz) < 1 && roadDist8(car.x, car.z) > ROAD_W / 2 + 1.5 && dist2(car.x, car.z, P.x, P.z) < 70 * 70) {
    const h = PEDS.find(p => p.role8 === 'hoa'); if (h && free8(h) && dist2(h.x, h.z, car.x, car.z) < 50 * 50 && lineClear(h.x, h.z, car.x, car.z)) { setS8(h, 'cite'); AI8.citeT = 30; }
  }
  // night: half the neighbors go home; morning: they come back out somewhere you are not looking
  if ((AI8.nightT -= dt) < 0) { AI8.nightT = 1.5;
    const homeN = count('home'), cam = camera.position;
    if (night8() && homeN < PEDS.length * 0.5) { const p = PEDS.find(q => !q.s8 && !q.mood5 && q.down <= 0 && !(q.frz7 > 0) && !q.role8 && dist2(q.x, q.z, cam.x, cam.z) > 70 * 70); if (p) { setS8(p, 'home'); p.x = p.z = 5000; p.rig.root.position.set(5000, -50, 5000); p.rig.root.visible = false; AI8.stats.home++; } }
    else if (!night8() && homeN) { const p = PEDS.find(q => q.s8 && q.s8.k === 'home'); for (let k = 0; k < 12 && p; k++) { const R = pick(ROADS), t = Math.random(); const x = lerp(R[0], R[2], t), z = lerp(R[1], R[3], t); if (Math.hypot(x - cam.x, z - cam.z) < 70) continue; endS8(p); snapRoad8(p, x, z); pedPos(p); p.rig.root.position.set(p.x, 0, p.z); break; } }
  }
}
// dog on a leash
function tickDogs8(dt) {
  for (const p of PEDS) { const D = p.dog8; if (!D) continue; const r = D.rig;
    if (p.s8 && p.s8.k === 'home') { r.root.visible = false; continue; } r.root.visible = p.rig.root.visible;
    let tx, tz;
    if (p.down > 0) { const a = T * 5; tx = p.x + Math.cos(a) * 2.2; tz = p.z + Math.sin(a) * 2.2; if ((D.bark -= dt) < 0) { D.bark = 0.8; word7(D.x, 1.8, D.z, 'BORK!', '#ffffff', 2); } }
    else { const yaw = p.rig.root.rotation.y; tx = p.x - Math.sin(yaw) * 1.6 + Math.cos(yaw) * 0.7; tz = p.z - Math.cos(yaw) * 1.6 - Math.sin(yaw) * 0.7; }
    const dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz), sp = Math.min(d * 4, p.down > 0 ? 9 : 6);
    if (d > 0.05) { D.x += dx / d * Math.min(d, sp * dt); D.z += dz / d * Math.min(d, sp * dt); r.root.rotation.y = lerpAng(r.root.rotation.y, Math.atan2(dx, dz), dt * 8); }
    r.root.position.set(D.x, 0, D.z); animRig(r, dt, d > 0.15 ? sp : 0, T);
    if (P.onFoot && dist2(D.x, D.z, P.x, P.z) < 16 && (D.bark -= dt) < -6) { D.bark = 0; word7(D.x, 1.8, D.z, 'BORK!', '#ffffff', 2); SFX.bonk && tone(520, 0.06, 'square', 0.05); if (Math.random() < 0.5) { floatT = 0; floatLine(p.P.name, pick(DOG8)); } }
  }
}
const _upd8 = updatePeds;
updatePeds = function (dt, t) {
  for (const p of PEDS) {
    if (p.s8 && p.s8.k !== 'home' && (p.down > 0 || p.frz7 > 0 || p.mood5)) endS8(p);
    // heads turn toward you when you walk close
    if (!p.s8 && p.down <= 0 && P.onFoot && dist2(p.x, p.z, P.x, P.z) < 49) p.rig.look8 = clamp(angWrap(Math.atan2(P.x - p.x, P.z - p.z) - p.rig.root.rotation.y), -1.1, 1.1); else if (!p.s8) p.rig.look8 = null;
  }
  const mine = []; for (let i = PEDS.length - 1; i >= 0; i--) if (PEDS[i].s8) mine.push(PEDS.splice(i, 1)[0]);
  try { _upd8(dt, t); } finally { for (let i = mine.length - 1; i >= 0; i--) PEDS.push(mine[i]); }
  for (const p of mine) if (p.s8) tickS8(p, dt);
  brains8(dt); tickDogs8(dt);
};

// ---------- drivers ----------
function nearestEdge8(c) { let best = null, bd = 1e9; for (const e of RG.edges) { const A = RG.nodes[e[0]], B = RG.nodes[e[1]], x = (A.x + B.x) / 2, z = (A.z + B.z) / 2, d = dist2(x, z, c.x, c.z); if (d < bd) { bd = d; best = e; } }
  if (best) { const A = RG.nodes[best[0]], B = RG.nodes[best[1]], f = Math.cos(c.yaw) * (B.z - A.z) + Math.sin(c.yaw) * (B.x - A.x) >= 0; c.from = f ? best[0] : best[1]; c.to = f ? best[1] : best[0]; c.next = -1; } }
function personality8(c) {
  if (c.pers8) return; const r = Math.random(); c.pers8 = r < 0.6 ? 'calm' : r < 0.85 ? 'rusher' : 'nervous'; c.drv8 = pick(DRIVERS8);
  if (c.pers8 === 'rusher') c.cruise = (c.cruise || 12) + 4; else if (c.pers8 === 'nervous') c.cruise = Math.max(8, (c.cruise || 12) - 3);
}
function rage8(c) {
  if (c.rage8 > 0 || c.dead5 || AI8.rageN >= 2) return;
  c.rage8 = 11; AI8.stats.rages++; floatT = 0; floatLine(c.drv8, pick(c.rageL9 || DRV8_RAGE)); SFX.horn();
}
const _ccc8 = carCarCollide;
carCarCollide = function (a, b) {
  const imp = _ccc8(a, b);
  if (imp > 4 && a === car && b && b.pers8 && TRAFFIC.includes(b) && !(b.rage8 > 0) && (b.hitT8 || 0) < T) {
    b.hitT8 = T + 2; if (Math.random() < 0.55) { floatT = 0; floatLine(b.drv8, pick(b.hitL9 || DRV8_HIT)); }
    if (imp > 6 && Math.random() < (b.pers8 === 'rusher' ? 0.7 : b.pers8 === 'nervous' ? 0.1 : 0.35)) rage8(b);
  }
  return imp;
};
function aheadOf8(c, x, z, len, half) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = x - c.x, rz = z - c.z, a = rx * fx + rz * fz, s = Math.abs(rx * fz - rz * fx); return a > 0.5 && a < len && s < half ? a : 0; }
const _ut8 = updateTraffic;
updateTraffic = function (dt) {
  for (const c of TRAFFIC) personality8(c);
  const raging = []; for (let i = TRAFFIC.length - 1; i >= 0; i--) { const c = TRAFFIC[i]; if (c.rage8 > 0 && !(c.cruise7 > 0) && !(c.blind7 > 0)) raging.push(TRAFFIC.splice(i, 1)[0]); }
  AI8.rageN = raging.length;
  try { _ut8(dt); } finally { for (const c of raging) if (!c.dead5) TRAFFIC.push(c); }
  // road rage: chase the hatchback for a bit, ram it, then calm down and rejoin the roads
  for (const c of raging) { if (c.dead5) continue; c.rage8 -= dt;
    const tx = px8(), tz = pz8(), d = Math.hypot(tx - c.x, tz - c.z);
    if (c.rage8 <= 0 || d > 90 || IN7.room) { c.rage8 = 0; floatT = 0; if (d < 60) floatLine(c.drv8, pick(DRV8_CALM)); nearestEdge8(c); continue; }
    if (P.onFoot) { aiDrive(c, tx, tz, d > 8 ? 14 : 0, dt); if ((c.honk8 = (c.honk8 || 0) - dt) < 0) { c.honk8 = 1.2; SFX.horn(); } }
    else { aiDrive(c, tx + car.vx * 0.35, tz + car.vz * 0.35, 26, dt); const imp = _ccc8(car, c); if (imp > 3 && (c.ram8 || 0) < T) { c.ram8 = T + 0.8; SFX.crash(); shake(0.4); damageCar(imp * 0.5); word7(c.x, 3, c.z, pick(['RAMMED!', 'ROAD RAGE!', 'HEY!']), '#ff5050'); } }
    for (const o of TRAFFIC) carCarCollide(c, o);
    if ((c.honk8 = (c.honk8 || 0) - dt) < 0) { c.honk8 = 2.5; SFX.horn(); }
  }
  // cars far away come back around closer, out of sight
  if ((AI8.carT = (AI8.carT || 0) - dt) < 0 && RG && RG.edges) { AI8.carT = 2;
    const cx = px8(), cz = pz8(), cam = camera.position, c = TRAFFIC.find(t => !(t.rage8 > 0) && !t.dead5 && dist2(t.x, t.z, cx, cz) > 230 * 230 && dist2(t.x, t.z, cam.x, cam.z) > 200 * 200);
    if (c) for (let k = 0; k < 16; k++) { const e = pick(RG.edges), A = RG.nodes[e[0]], B = RG.nodes[e[1]], x = (A.x + B.x) / 2, z = (A.z + B.z) / 2, d = Math.hypot(x - cx, z - cz);
      if (d < 95 || d > 170 || Math.hypot(x - cam.x, z - cam.z) < 90 || TRAFFIC.some(o => o !== c && dist2(o.x, o.z, x, z) < 400)) continue;
      c.x = x; c.z = z; c.yaw = Math.atan2(B.x - A.x, B.z - A.z); c.vx = c.vz = 0; c.from = e[0]; c.to = e[1]; c.next = -1; c.stuck = 0; c.unst = 0; if (c.mesh) syncCarMesh(c); AI8.stats.carsMoved = (AI8.stats.carsMoved || 0) + 1; break; }
  }
  // yield to people in the road, and pull over for sirens
  for (const c of TRAFFIC) { if (c.rage8 > 0) continue; let stop = 0, who = null;
    if (P.onFoot && !IN7.room) { const a = aheadOf8(c, P.x, P.z, 10, 2.4); if (a) { stop = a; who = 'you'; } }
    if (!stop) for (const p of PEDS) { if (p.down > 0 || !p.s8 || (p.s8.k !== 'cross' && p.s8.k !== 'gawk' && p.s8.k !== 'help' && p.s8.k !== 'follow')) continue; const a = aheadOf8(c, p.x, p.z, 10, 2.6); if (a) { stop = a; who = p; break; } }
    let damp = 0; if (stop) damp = stop < 6 ? 9 : 4;
    if (HR.chase && !damp) for (const k of HR.cops) if (dist2(k.x, k.z, c.x, c.z) < 28 * 28) { damp = 2.5; break; }
    if (damp) { const f = Math.exp(-damp * dt); c.vx *= f; c.vz *= f; c.stuck = 0; c.unst = 0; if (c.mesh) syncCarMesh(c); }
    if (who === 'you') { c.wait8 = (c.wait8 || 0) + dt; if (c.wait8 > (c.pers8 === 'rusher' ? 0.8 : 2) && (c.honk = (c.honk || 0) - dt) < 0) { c.honk = 3; SFX.horn(); if ((c.yell8 || 0) < T) { c.yell8 = T + 8; floatT = 0; floatLine(c.drv8, pick(c.honkL9 || DRV8_HONK)); } } } else c.wait8 = 0;
  }
};

// ---------- the cast: step around, look at you, react to tools ----------
function castLife8(dt) {
  const ok = mode === 'play' && !MS && !IN7.room;
  const px = px8(), pz = pz8();
  for (const id in NPCS) { const n = NPCS[id], r = n.rig; if (!r || !r.root.visible) { if (r) r.walk8 = 0; continue; }
    if (NOWANDER8[id] || (r.kind !== 'human' && r.kind !== 'dog') || (id === 'louie' && louieZoom > 0)) { r.walk8 = 0; continue; }
    // someone else (a mission, a scene) moved them: that spot is home now
    if (n.lx8 === undefined || Math.abs(n.x - n.lx8) > 0.01 || Math.abs(n.z - n.lz8) > 0.01) { if (!n.w8 || !n.w8.go) n.home8 = [n.x, n.z]; n.lx8 = n.x; n.lz8 = n.z; }
    if (!n.home8) n.home8 = [n.x, n.z]; const W = n.w8 || (n.w8 = { wait: rand(3, 9), go: false });
    const d2 = dist2(px, pz, n.x, n.z), close = d2 < 6 * 6;
    if (!ok || close || mode === 'talk') { if (W.go) { W.go = false; W.wait = rand(4, 9); } r.walk8 = 0; }
    else if (W.go) {
      const dx = W.tx - n.x, dz = W.tz - n.z, d = Math.hypot(dx, dz), sp = r.kind === 'dog' ? 2.6 : 1.3;
      if (d < 0.25) { W.go = false; W.wait = rand(5, 13); r.walk8 = 0; }
      else { const s = Math.min(d, sp * dt); n.x += dx / d * s; n.z += dz / d * s; r.root.position.set(n.x, 0, n.z); r.root.rotation.y = lerpAng(r.root.rotation.y, Math.atan2(dx, dz), dt * 8); r.walk8 = sp; n.lx8 = n.x; n.lz8 = n.z; }
    } else if ((W.wait -= dt) < 0 && d2 < 140 * 140) {
      const a = Math.random() * 6.283, rr = rand(1.2, 3), pt = [n.home8[0] + Math.cos(a) * rr, n.home8[1] + Math.sin(a) * rr];
      if (!blockedAt(pt[0], pt[1], 0.9) && lineClear(n.x, n.z, pt[0], pt[1])) { W.tx = pt[0]; W.tz = pt[1]; W.go = true; } else W.wait = rand(2, 5);
    }
    // turn toward you when you are near, back to their usual way when you leave
    if (!W.go && mode === 'play') {
      if (d2 < 12 * 12) { const want = Math.atan2(px - n.x, pz - n.z), rel = angWrap(want - r.root.rotation.y);
        if (Math.abs(rel) > 0.9 || d2 < 25) { r.root.rotation.y = lerpAng(r.root.rotation.y, want, dt * 3); r.look8 = null; } else r.look8 = clamp(rel, -1, 1); }
      else { r.look8 = null; if (d2 > 18 * 18 && n.yaw !== undefined) r.root.rotation.y = lerpAng(r.root.rotation.y, n.yaw, dt * 0.8); }
    } else r.look8 = null;
  }
  // swinging a tool near someone in the cast gets a reaction
  AI8.toolT -= dt;
  if (ok && P.onFoot && W7.atkT > 0 && AI8.toolT < 0) {
    let best = null, bd = 7 * 7; for (const id in NPCS) { const n = NPCS[id]; if (!n.rig.root.visible || NOWANDER8[id]) continue; const d = dist2(P.x, P.z, n.x, n.z); if (d < bd) { bd = d; best = id; } }
    if (best) { AI8.toolT = 7; const n = NPCS[best]; rigAct(n.rig, n.rig.kind === 'human' ? pick(['angry', 'facepalm', 'shrug']) : 'angry', 1.6); say(best, TOOL8[best] || 'Hey! Watch it with that!', 2.2); }
  }
}
// big air in the car: people cheer
function stunts8(dt) {
  if (!car || P.onFoot) { AI8.prevAir = 0; return; }
  const a = car.air || 0;
  if (AI8.prevAir > 1.0 && a === 0) { let n = 0; for (const p of PEDS) if (free8(p) && dist2(p.x, p.z, car.x, car.z) < 40 * 40) { rigAct(p.rig, 'cheer', 1.6); n++; }
    if (n) { floatT = 0; const p = PEDS.find(q => free8(q) && dist2(q.x, q.z, car.x, car.z) < 40 * 40); if (p) floatLine(p.P.name, pick(['SEND IT!', 'Ten out of ten! Vern says two!', 'Do it again!', 'My kid saw that. Thanks a lot.'])); } }
  AI8.prevAir = a;
}
const _uhr8a = updateHR;
updateHR = function (dt) { _uhr8a(dt); castLife8(dt); stunts8(dt); };
// witness counters show on the minimap as orange, road ragers as red
const _dm8 = drawMinimap;
drawMinimap = function () {
  _dm8(); if (IN7.room) return;
  const px = px8(), pz = pz8(), W = mini.width, sc = 1.3;
  mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  for (const c of TRAFFIC) if (c.rage8 > 0) { const x = c.x - px, z = c.z - pz; if (Math.abs(x) < 140 && Math.abs(z) < 140) { mg.fillStyle = '#ff3a3a'; mg.beginPath(); mg.arc(x, z, 4, 0, 6.283); mg.fill(); } }
  for (const p of PEDS) if (p.s8 && p.s8.k === 'witness') { const x = p.x - px, z = p.z - pz; if (Math.abs(x) < 140 && Math.abs(z) < 140) { mg.fillStyle = '#ff9a3a'; mg.beginPath(); mg.arc(x, z, 3.5, 0, 6.283); mg.fill(); } }
  mg.restore();
};
window.__oj8 = { bonk: (p, vx, vz) => bonkPed(p, vx, vz), AI8, PEDS, TRAFFIC, NPCS, snapRoad8, startGawk8, witness8, rage8, setS8, endS8, ROLE8, get time() { return S.time; }, setTime: h => { S.time = h; } };
