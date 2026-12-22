// ===== odd11.js: round 6. Tow Calls in Vern's tow truck, Todd's citations, card set rewards, chattier fares =====
const T11 = { stats: { tows: 0, towFails: 0, citations: 0, sets: 0, chatter: 0 }, call: null, offerT: 8, lastCards: -1 };

// ---------- 1. Tow Calls (a vehicle side job for Vern's tow truck) ----------
const TOW_LOTS11 = [
  { name: "Vern's lot (Gas-N-Go)", x: -96, z: 20, side: 'MB' },
  { name: 'Flow Pros back lot', x: 236, z: 20, side: 'PL' },
];
const TOW_CALLS11 = [
  { who: 'vern', start: 'Tow call. Somebody parked in a crater. Bring it to the lot. Two stars if you scratch it.', done: 'Dropped. Clean. I will give you three stars. Do not tell anyone.' },
  { who: 'vern', start: 'Another one. It "made a noise." Everything makes a noise. Go get it.', done: 'That noise was the car. Now it is my noise. Good work.' },
  { who: 'vern', start: 'Wreck by the road. Owner says it was like that when he got there. It was not.', done: 'Logged it. Under CAUSE I put "Tuesday."' },
  { who: 'vern', start: 'Todd called. He hit something with something. Go get the something.', done: 'Todd says thanks. Todd says it was the car\'s fault. It was Todd.' },
  { who: 'vern', start: 'This one is still smoking. Do not breathe the smoke. Do not rate the smoke.', done: 'Smoke is out. Review: would not recommend smoke.' },
];
const TOW_WAIT11 = ['Hook it slow. You are not Bottie.', 'Slow down to hook it. Under five. Like a gentleman.', 'Back up to it. Nice and easy. That is the whole job.'];
function towTruck11() { return car && !P.onFoot && car.type === 'tow'; }
function towWreck11(x, z, yaw) {
  const c = makeCar('traffic', x, z, yaw, 0x8a8478); c.mesh.traverse(o => { if (o.isMesh && o.material && o.material.type === 'MeshToonMaterial') o.material = M(0x3a3430); });
  c.mesh.rotation.z = 0.05; return c;
}
function offerTow11() {
  const x = car.x, z = car.z;
  // reuse a real wreck from a crash if there is one nearby
  let w = (T5.wrecks || []).find(c => Math.hypot(c.x - x, c.z - z) > 40 && Math.hypot(c.x - x, c.z - z) < 220);
  if (w) { T5.wrecks.splice(T5.wrecks.indexOf(w), 1); }
  else {
    let pt = null; for (let k = 0; k < 6 && !pt; k++) { const rp = roadPointNear(x, z, 70 + k * 15, k % 3), sb = snapRoad8(null, rp[0], rp[1]); if (sb && !blockedAt(sb.x, sb.z, 1.5)) pt = sb; }
    if (!pt) return false; w = towWreck11(pt.x, pt.z, rand(0, 6.28)); w.own11 = true;
  }
  const C = TOW_CALLS11[T11.stats.tows % TOW_CALLS11.length];
  const ring = ring10(w.x, w.z, 0xff9a30, 4.5);
  const lab = labelSprite('TOW ME', '#ff9a30', 3.5); lab.position.set(w.x, 4.4, w.z); scene.add(lab);
  T11.call = { C, w, ring, lab, hooked: false, t: 75, smoke: 0, lot: null, waitSaid: 0 };
  say(C.who, C.start, 3); toast('TOW CALL\n(orange on the map)', 1.8);
  return true;
}
function endTow11(win) {
  const K = T11.call; if (!K) return; drop10(K.ring); if (K.lab) drop10(K.lab); T11.call = null; hud10(null);
  if (K.w) { if (K.w.own11 || win) world.remove(K.w.mesh); else { K.w.wreckT = 30; T5.wrecks.push(K.w); } }
  if (win) {
    const pay = 45 + Math.round(K.dist * 0.2); S.tows11 = (S.tows11 || 0) + 1; T11.stats.tows++; addCoins(pay); SFX.win();
    toast('TOW DONE  +$' + pay + '\nTOWS: ' + S.tows11, 2.2); say(K.C.who, K.C.done, 3); T11.offerT = 10; save();
  } else { T11.stats.towFails++; SFX.fail(); toast('TOW CALL OVER\nOut of time', 1.8); say('vern', 'Somebody else got it. Somebody slower. One star.', 2.4); T11.offerT = 25; }
}
function tickTow11(dt) {
  const busy = MS || GIG.on || IN7.room || G10.ride;
  const K = T11.call;
  if (!K) { if (!busy && towTruck11() && !HR.chase && (T11.offerT -= dt) <= 0) { T11.offerT = 20; offerTow11(); } return; }
  if (busy || !towTruck11()) { if (P.onFoot && !busy) { if ((K.leave = (K.leave || 0) + dt) < 20) return; } endTow11(false); return; }
  K.leave = 0; K.t -= dt; const w = K.w; K.ring.rotation.y += dt;
  if ((K.smoke -= dt) <= 0) { K.smoke = 0.5; smokePuff(w.x, 1.5, w.z, K.hooked ? 0x555555 : 0x222222); }
  if (!K.hooked) {
    const d = Math.hypot(car.x - w.x, car.z - w.z);
    hud10('TOW CALL: hook the wreck  ' + Math.ceil(K.t) + 's  ' + Math.round(d) + 'm');
    if (d < 7 && Math.abs(carSpeed(car)) >= 5 && (K.waitSaid -= dt) <= 0) { K.waitSaid = 5; say('vern', pick(TOW_WAIT11), 2); }
    if (d < 7 && Math.abs(carSpeed(car)) < 5) {
      K.hooked = true; drop10(K.ring); drop10(K.lab); K.lab = null; tone(180, 0.2, 'square', 0.08); tone(120, 0.3, 'square', 0.08, 0.15); toast('HOOKED', 1);
      K.lot = TOW_LOTS11.slice().sort((a, b) => Math.hypot(a.x - car.x, a.z - car.z) - Math.hypot(b.x - car.x, b.z - car.z))[0];
      K.dist = Math.hypot(K.lot.x - car.x, K.lot.z - car.z); K.t += Math.round(K.dist / 11 + 10); K.ring = ring10(K.lot.x, K.lot.z, 0xff9a30, 7);
    }
  } else {
    const [fx, fz] = carFwd(car); w.x = car.x - fx * 6.2; w.z = car.z - fz * 6.2; w.yaw = car.yaw;
    w.mesh.position.set(w.x, 0.6, w.z); w.mesh.rotation.set(-0.18, car.yaw, 0);
    const d = Math.hypot(car.x - K.lot.x, car.z - K.lot.z);
    hud10('TOW CALL: drop at ' + K.lot.name + '  ' + Math.ceil(K.t) + 's  ' + Math.round(d) + 'm');
    if (d < 10 && Math.abs(carSpeed(car)) < 6) { endTow11(true); return; }
  }
  if (K.t <= 0) endTow11(false);
}

// ---------- 2. Todd's citations when you get busted ----------
const CITE_OPEN11 = ['Okay. Reading the charges. Out loud. That is the rule. I think.', 'Citation time. I practiced this in the mirror.', 'Hold still. I am writing. I write slow on purpose.'];
const CITE_CLOSE11 = ['Fine is paid. Mayor Glenn says the charges are temporary.', 'That is all. Please do not tell Glenn I said "please."', 'Have a nice day. That is not a charge. That is a wish.'];
function charges11() {
  const L = [];
  if (S.bonked > 0) L.push('bonking ' + S.bonked + ' neighbor' + (S.bonked > 1 ? 's' : '') + ' (they are fine)');
  if (S.smashed > 0) L.push('assault on ' + S.smashed + ' prop' + (S.smashed > 1 ? 's' : '') + ', some of them Re-Elect Glenn signs');
  if (S.booms) L.push(S.booms + ' "unplanned car events"');
  if (car && car.hitch10) L.push('driving a borrowed car (it is still borrowed)');
  if (S.wash10) L.push('changing your car color ' + S.wash10 + ' time' + (S.wash10 > 1 ? 's' : '') + ' without telling me');
  if (AI9 && AI9.stats && AI9.stats.goosed) L.push('excessive goose agitation');
  L.push(pick(['being near the Dome in a suspicious way', 'failure to wave at a guard booth', 'loitering at speed', 'parking in a feeling']));
  return L.slice(-3);
}
const _ec11 = endChase;
endChase = function (busted) {
  _ec11(busted);
  if (!busted || MS || mode !== 'play') return;
  T11.stats.citations++; S.cites11 = (S.cites11 || 0) + 1;
  const ch = charges11(), num = '1468-' + String(100 + S.cites11).slice(-3);
  setTimeout(() => { if (mode !== 'play' || MS) return; talk([['todd', pick(CITE_OPEN11)], ['todd', 'Citation number ' + num + '. Charges: ' + ch.join('; ') + '.'], ['todd', pick(CITE_CLOSE11)]]); }, 1600);
};

// ---------- 3. card set rewards ----------
const SET11 = { 1: ['hal', 'Breaking: a complete set of Mistake Bay cards. Nigel, what does it mean?'], 2: ['nigel', 'All the Pocket Lantern cards, Hal. Somebody read the lore. On purpose.'], 3: ['hal', 'Every "All Hands" card. Both sides. Nobody learned anything, but they collected it.'], 4: ['nigel', 'The whole Lid Night set. Hal, I am weeping. On air.'] };
function tickCards11() {
  if (S.cards.length === T11.lastCards) return; const first = T11.lastCards < 0; T11.lastCards = S.cards.length;
  S.cardSets11 = S.cardSets11 || [];
  const lvls = [...new Set(CARDS.map(c => c.lvl))];
  for (const L of lvls) { if (S.cardSets11.includes(L)) continue; const set = CARDS.filter(c => c.lvl === L); if (!set.length || !set.every(c => S.cards.includes(c.i))) continue;
    S.cardSets11.push(L); if (first) continue; T11.stats.sets++; addCoins(200); SFX.win();
    toast('CARD SET COMPLETE (CHAPTER ' + L + ')\n+$200', 2.6); const l = SET11[L] || SET11[1]; setTimeout(() => news('Channel Six: "' + l[1] + '"'), 2000); save(); }
}

// ---------- 4. chattier Odd Rides fares ----------
const FARE_MORE11 = {
  TRISTON: ['If we crash, that is a lesson. For your aura.', 'Turn left with confidence. No. Your other left. Plus one anyway.'],
  'H.O.A. DEBRA': ['Your seat covers are not an approved pattern.', 'I will be filing a form about this form.'],
  LINDA: ['Do not mention the boat. I did not mention the boat. You mentioned it with your face.', 'Pool Supply has a sale. Everything is half off. Like my marriage.'],
  'BIG KEITH': ['Chat wants a jump. Sorry. Do not do a jump. Sorry.', 'K9K9 stream is at four viewers. You are one of them now.'],
  'CARDIO GREG': ['Is this a hill? It feels like a hill. Cardio.', 'Breathe from the diaphragm. You, not the car.'],
  'SLOPVERSE SURVIVOR': ['I almost opened the Feed. I opened the window instead. Look. A tree.', 'Is that a real goose or a video of a goose? Real. Okay. Okay.'],
  'BESSIE WATCHER': ['Slow by the water. Slower. That ripple? No. Log it anyway.', 'Nobody else names her. We name her. Bessie.'],
  'GUARDIAN OF THE LIGHT': ['Sunkeep sees all. Sunkeep saw that turn.', 'A lantern in the dark is a promise. Your turn signal is a rumor.'],
  'GLIMMER & CO. REP': ['We are opening three more. All in this car.', 'One. Two. Three. That was three bumps. Branding.'],
  'FLOW PROS TRAINEE': ['Marcus says every pipe has a story. This one is about you, bro.', 'Derek says hi. Derek always says hi, bro.'],
  'CH6 INTERN': ['Hal wants it hot. Nigel wants it now. I want a nap.', 'If Channel Six asks, the coffee crashed. Not you.'],
  SCAPULA: ['Your jaw tensed on that turn. Five for a second. Back to four.', 'Chewing is a lifestyle. Driving is a jaw exercise.'],
};
const AIR11 = ['WE ARE FLYING. I did not pay for flying.', 'Was that a ramp? Why did you aim at the ramp?', 'My stomach is still up there.'];
const FAST11 = ['Vern would rate this speed one star.', 'This is faster than the Feed loads.', 'Is the speed limit temporary too?'];
function tickChatter11(dt) {
  const R = G10.ride; if (!R) { T11.chat = null; return; }
  const c = T11.chat && T11.chat.R === R ? T11.chat : (T11.chat = { R, extra: (FARE_MORE11[R.F.name] || []).slice(), next: R.t0 * 0.8, air: 0, fast: 0 });
  const who = { name: R.F.name, col: R.F.col };
  c.air -= dt; c.fast -= dt;
  if ((car.y || 0) > 1.8 && c.air <= 0) { c.air = 8; say(who, pick(AIR11), 2.2); T11.stats.chatter++; R.air11 = (R.air11 || 0) + 1; }
  else if (Math.abs(carSpeed(car)) * 2.237 > 60 && c.fast <= 0) { c.fast = 14; say(who, pick(FAST11), 2.2); T11.stats.chatter++; }
  else if (c.extra.length && R.t < c.next && R.mid !== undefined && Math.abs(R.t - R.t0 * 0.55) > 2) { c.next = R.t - R.t0 * 0.28; say(who, c.extra.shift(), 2.8); T11.stats.chatter++; }
}
// a stunt tip: airtime with a fare aboard pays a little extra
const _endR11 = endRide10;
endRide10 = function (win, why) { const R = G10.ride; if (win && R && R.air11) { addCoins(R.air11 * 10); setTimeout(() => toast('AIRTIME BONUS +$' + R.air11 * 10, 1.4), 2500); } return _endR11(win, why); };

// fares don't wave down a tow truck that's on a call
const _of11 = offerFare10; offerFare10 = function () { if (T11.call || towTruck11()) return false; return _of11(); };

// ---------- hooks ----------
const _uhr11 = updateHR;
updateHR = function (dt) { _uhr11(dt); if (mode !== 'play' || IN7.room || !G10.built) return; tickTow11(dt); tickCards11(); tickChatter11(dt); };
const _dm11 = drawMinimap;
drawMinimap = function () {
  _dm11(); if (IN7.room || !T11.call) return;
  const K = T11.call, px = px10(), pz = pz10(), W = mini.width, sc = 1.3; mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  const x = K.hooked ? K.lot.x : K.w.x, z = K.hooked ? K.lot.z : K.w.z; mg.fillStyle = '#ff9a30'; mg.beginPath(); mg.arc(x - px, z - pz, 6, 0, 6.283); mg.fill(); mg.restore();
};
const _prog11 = progressHTML;
progressHTML = function () { return _prog11() + '<div class="row">Tow calls <b>' + (S.tows11 || 0) + '</b> • Card sets <b>' + (S.cardSets11 || []).length + ' / 4</b> • Citations <b>' + (S.cites11 || 0) + '</b></div>'; };
window.__oj11 = { T11, offerTow11, endTow11, charges11, TOW_LOTS11, spawnTow: () => { if (!P.onFoot) exitCar(); spawnCar('tow', P.x + 3, P.z, 0); P.onFoot = true; enterCar(); }, bust: () => endChase(true), CARDS, get mode() { return mode; } };
