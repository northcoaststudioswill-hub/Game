// ===== polish3.js: car enter/exit animation, camera/label/smoke/beacon fixes, more barks and street lore =====
// --- enter / exit car: walk to the door, duck in; pop out with a hop ---
let CARANIM = null;
function enterCar() {
  const [fx, fz] = carFwd(car), dx = car.x - fz * 1.6, dz = car.z + fx * 1.6;
  CARANIM = { kind: 'in', t: 0, dur: 0.38, x0: P.x, z0: P.z, dx, dz };
  P.onFoot = false; SFX.door(); car.bv += 1.2;
}
function exitCar() {
  P.onFoot = true; const [fx, fz] = carFwd(car); P.x = car.x - fz * 3.2; P.z = car.z + fx * 3.2; P.y = 0; P.vy = 0;
  const o = { x: P.x, z: P.z }; collideStatic(o, 0.5); P.x = o.x; P.z = o.z;
  P.yaw = car.yaw; P.rig.root.visible = true; car.vx *= 0.3; car.vz *= 0.3; SFX.door(); car.bv += 1;
  CARANIM = { kind: 'out', t: 0, dur: 0.42 }; P.rig.root.scale.set(1, 0.55, 1);
  if (Math.random() < 0.5) rigAct(P.rig, pick(['shrug', 'stretch', 'wave']), 0.9);
}
function updateCarAnim(dt) {
  const A = CARANIM; if (!A || !P.rig) return; A.t += dt; const k = Math.min(1, A.t / A.dur), r = P.rig.root;
  if (A.kind === 'in') {
    if (k < 1) { r.visible = true; const e = k * k; r.position.set(lerp(A.x0, A.dx, e), (car.y || 0) + Math.sin(k * Math.PI) * 0.4, lerp(A.z0, A.dz, e)); r.rotation.y = car.yaw + Math.PI / 2; const s = 1 - k * 0.45; r.scale.set(s, s, s); animRig(P.rig, dt, 4, T); }
    else { r.visible = false; r.scale.set(1, 1, 1); CARANIM = null; }
  } else { const s = 0.55 + 0.45 * Math.min(1, k * 1.4) + Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.12; r.scale.set(1, s, 1); if (k >= 1) { r.scale.set(1, 1, 1); CARANIM = null; } }
}
// --- extra rig acts (stretch, wave, facepalm, laugh, point) layered on animRig ---
const _animRigBase = animRig;
animRig = function (r, dt, speed, t) {
  _animRigBase(r, dt, speed, t);
  if (!r || r.kind !== 'human' || !r.act) return; const q = t * 10;
  if (r.act === 'stretch') { r.armL.rotation.x = r.armR.rotation.x = -3.0; r.armL.rotation.z = -0.15; r.armR.rotation.z = 0.15; r.torso.rotation.x = -0.15; r.head.rotation.x = -0.2; }
  else if (r.act === 'wave') { r.armR.rotation.x = -0.2; r.armR.rotation.z = 2.5 + Math.sin(q * 0.9) * 0.4; }
  else if (r.act === 'facepalm') { r.armR.rotation.x = -2.2; r.armR.rotation.z = -0.5; r.head.rotation.x = 0.35; r.torso.rotation.x = 0.12; }
  else if (r.act === 'laugh') { r.torso.rotation.x = -0.25 + Math.abs(Math.sin(q * 0.9)) * 0.2; r.armL.rotation.x = r.armR.rotation.x = -0.4; r.hips.position.y = 1.0 + Math.abs(Math.sin(q * 0.9)) * 0.06; }
  else if (r.act === 'point') { r.armR.rotation.x = -1.55; r.armR.rotation.z = 0; r.head.rotation.y = 0; }
  else if (r.act === 'punch') { const k = Math.sin(Math.min(1, (0.5 - (r.actT || 0)) / 0.5) * Math.PI); r.armR.rotation.x = -1.6 * k; r.armR.rotation.z = 0; r.torso.rotation.y = -0.4 * k; }
};
// --- smoke: lighter, smaller puffs ---
smokeMat.color.set(0xb8b8b8); smokeMat.opacity = 0.42;
const _updSmoke = updateCarDamage;
updateCarDamage = function (c, dt) {
  _updSmoke(c, dt);
  for (const s of SMOKE) { s.m.scale.setScalar(0.35 + s.t * 1.0); s.m.material.opacity = Math.max(0, 0.42 - s.t * 0.3); if (s.m.material.color.getHex() === 0x222222) s.m.material.color.set(0x6a6a6a); }
};
// --- beacons fade when the camera is close so the column never fills the screen ---
const _beaconBase = beacon;
beacon = function (x, z, color, r = 3.2) {
  const g = _beaconBase(x, z, color, r), col = g.children[0];
  col.onBeforeRender = (rd, sc, cam) => { const d = Math.hypot(cam.position.x - x, cam.position.z - z); col.material.opacity = clamp((d - r - 6) / 40, 0.02, 0.22); };
  return g;
};
// --- conversations between nearby cast (lore pairs), and both-sides barks in Level 3 ---
const CONVOS = [
  ['marcus', 'derek', [["Derek. Content, bro.", 'Yep.'], ['We are fully booked, bro.', 'We have one van.'], ['Five stars, bro. Read them.', 'You wrote them.']]],
  ['zeke', 'june', [['Patch 0.48 is basically done.', 'That is going in the incident report.'], ['It works on my machine.', 'Go water yourself, Zeke.']]],
  ['brick', 'gary', [['Brick\'s Lines: Gary speaks.', '(Gary does not speak.)'], ['Half up front, Gary.', '(Gary hands over half a sandwich.)']]],
  ['will', 'erin', [['Let me just push this first.', 'Nice and steady.'], ['That was a feature.', 'The sprouts ate a sock, Will.']]],
  ['pappy', 'hank', [['Three tents and a dream.', 'And one boulder.'], ['In my day roads were dirt.', 'Stay on the dirt.']]],
  ['vern', 'mort', [['Two stars.', 'I know how it ends.'], ['We walk at this establishment.', 'Hello, meat.']]],
  ['glenn', 'todd', [['Todd. Guard the thing.', 'Which thing, sir?'], ['Next question.', 'I did not ask one, sir.']]],
  ['bottie', 'marcus', [['CLANK CLANK.', 'Bro is a whole vibe.'], ['PLEASE RATE THIS RESPONSE.', 'Five stars, bro.']]],
];
const L3_BARKS = {
  zeke: ['The other side has porches. Real ones.', 'I put the gate on a timer. It is temporary.'], june: ['Their soup is fine. Ours is better.', 'Sprouts! Small and judging me.'],
  vern: ['Pocket Lantern: three stars. Do not tell anyone.', 'The road between: two stars.'], brick: ['Both sides, half up front.', 'New customers, bro.'],
  will: ['Merged both sides. Some conflicts.', 'Erin is running this. Thank goodness.'], marcus: ['Two towns. Twice the content, bro.', 'Flow Pros: now serving both sides.'],
  todd: ['Unlicensed gathering? Licensed? I will look it up.', 'Nobody goes up. Everybody goes across, now.'], pappy: ['Back then there was no Dome. Just a big tent.', 'The gate is open. About time.'],
  glenn: ['Mayor of both sides? Temporarily.', 'No comment. Both sides.'], mort: ['Twice the meat.', 'I know how this one ends. Block party.'],
  bottie: ['HELLO, BOTH SIDES.', 'NOW STREAMING ON TWO TOWNS.'], hank: ['Boulders on both sides now.', 'Evening. Both sides.'],
};
let convoT = 8;
const _ambBase = ambientCast;
ambientCast = function (dt) {
  convoT -= dt;
  if (convoT < 0 && mode === 'play' && !MS) {
    convoT = 14; const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
    for (const [a, b, lines] of CONVOS) { const A = NPCS[a], B = NPCS[b]; if (!A || !B || !A.rig.root.visible || !B.rig.root.visible) continue;
      if (dist2(px, pz, A.x, A.z) < 400 || dist2(px, pz, B.x, B.z) < 400) { const [l1, l2] = pick(lines); say(a, l1, 2.2); rigAct(A.rig, 'talk', 2); setTimeout(() => { if (mode === 'play') { say(b, l2, 2.4); rigAct(B.rig, pick(['talk', 'shrug', 'facepalm', 'laugh']), 2); } }, 2300); ambT = 8; return; } }
  }
  if (S.level === 3 && Math.random() < 0.5) { const save0 = {}; for (const k in L3_BARKS) { save0[k] = IDLE_LINES[k]; IDLE_LINES[k] = L3_BARKS[k]; } _ambBase(dt); for (const k in save0) IDLE_LINES[k] = save0[k]; return; }
  _ambBase(dt);
};
// --- more street lore (billboards placed where none stand yet) ---
[[-160, 50, 1, ['SWEAR JAR SAVINGS & LOAN', 'INTEREST PAID IN APOLOGIES'], '#c8a040'], [70, 60, 1, ['SPROUTS EAT SOCKS', 'CLOSE YOUR GATE (WILL)'], '#7ad850'],
 [270, -60, 1, ['PARKED IT IN ONE TRY', 'DEREK • FLOW PROS'], '#ffb030'], [-260, -40, 1, ["MORT'S MINUTE", 'ONE MINUTE. NO REFUNDS.'], '#a0a0b0'],
 [170, 60, 1, ['THE FEED', "DON'T GET UP. YOU NEVER DO."], '#ff2aa8'], [40, -10, 0, ['WELCOME, BOTH SIDES', 'GATE OPEN • TEMPORARILY'], '#ffd040']]
  .forEach(b => { if (!BILLBOARDS.some(o => Math.hypot(o[0] - b[0], o[1] - b[1]) < 25)) BILLBOARDS.push(b); });

// --- mobile performance: phone-tier outlines, shorter draw distance, adaptive resolution ---
const PERF = { scale: 1, acc: 0, n: 0, slow: 0, fast: 0, last: 0 };
applyQuality = function () {
  const cap = settings.quality >= 2 ? 2 : settings.quality === 1 ? 1.25 : 0.8;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap) * PERF.scale);
  renderer.shadowMap.enabled = settings.quality >= 2;
  try { OUTLINES.forEach(m => m.visible = settings.quality >= 2 || (settings.quality === 1 && m.material === OUTLINE_MAT_SM)); } catch (e) { }
};
if (IS_TOUCH) { camera.far = 380; camera.updateProjectionMatrix(); }
function perfTick(now) {
  requestAnimationFrame(perfTick); if (!PERF.last) { PERF.last = now; return; }
  const dt = now - PERF.last; PERF.last = now; if (document.hidden || dt > 250) return; PERF.acc += dt; PERF.n++;
  if (PERF.acc < 2000) return; const avg = PERF.acc / PERF.n; PERF.acc = 0; PERF.n = 0;
  if (avg > 30) { PERF.fast = 0; if (++PERF.slow >= 2 && PERF.scale > 0.6) { PERF.scale = Math.max(0.6, PERF.scale - 0.15); PERF.slow = 0; applyQuality(); } }
  else if (avg < 18) { PERF.slow = 0; if (++PERF.fast >= 3 && PERF.scale < 1) { PERF.scale = Math.min(1, PERF.scale + 0.1); PERF.fast = 0; applyQuality(); } }
  else { PERF.slow = PERF.fast = 0; }
}
requestAnimationFrame(perfTick); setTimeout(() => applyQuality(), 0);

// billboards that stood edge-on in the middle of a road move to the roadside and face traffic
BILLBOARDS.forEach(b => { if (!onRoad(b[0], b[1], 0)) return; if (b[2]) { b[0] += 12; b[2] = 0; } else { b[1] += 12; b[2] = 1; } });
