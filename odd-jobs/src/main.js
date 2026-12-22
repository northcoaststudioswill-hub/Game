// ===== main.js: boot, loop, player, camera, HUD, menus =====
function setClock(h) { S.time = h; applyTime(h); }
function openPanel(html) { $('pcard').innerHTML = html; $('panel').classList.remove('hide'); if (mode === 'play' || mode === 'talk') { mode = 'menu'; } }
function closePanel() { $('panel').classList.add('hide'); if (mode === 'menu') mode = 'play'; }
const GIVER_SPOT = { beef: [-208, -12, Math.PI], vern: [-103, 15, Math.PI], june: [-186, 13, Math.PI], kael: [-103, -18, Math.PI], glenn: [-117, -18, Math.PI], brick: [-104, 104, Math.PI], mort: [-209, 104, Math.PI], volt: [-50, 50, -Math.PI / 2] };
let markerSprite = null;
function boot() {
  buildWorld(); buildSky(); buildMapImage(); buildCollectibles();
  Object.entries(GIVER_SPOT).forEach(([id, [x, z, y]]) => placeNPC(id, x, z, y));
  placeNPC('todd', 18, 12, 0); placeNPC('will', 108, 15, Math.PI); placeNPC('erin', 122, 15, Math.PI); placeNPC('louie', 115, 19, Math.PI); placeNPC('marcus', 214, 15, Math.PI); placeNPC('derek', 226, 15, Math.PI); placeNPC('bottie', 220, -26, 0); placeNPC('merv', 212, -199, -0.5); placeNPC('hank', 300, 10, 0); placeNPC('pappy', 120, 137, Math.PI); placeNPC('trish', -276, 26, Math.PI / 2); placeNPC('gary', -97, 104, Math.PI); placeNPC('soggy', 188, -174, 0); placeNPC('zeke', -224, -14, Math.PI); NPCS.zeke.rig.root.visible = false;
  markerSprite = labelSprite('!', '#ffd040', 3); markerSprite.scale.set(2.4, 2.4, 1); world.add(markerSprite);
  spawnPeds(IS_TOUCH ? 14 : 22); spawnTraffic(IS_TOUCH ? 6 : 10);
  spawnCar('hatch', -215, -6, -Math.PI / 2);
  buildPlayerRig(); setClock(S.time);
  $('tContinue').style.display = hasSave() ? '' : 'none';
  $('tNew').onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } S = freshState(); startGame(true); };
  $('tContinue').onclick = () => { load(); startGame(false); };
  $('tHow').onclick = () => showControls(true);
  $('photo').onclick = () => togglePhoto();
  requestAnimationFrame(loop);
}
function startGame(fresh) {
  audioInit(); $('title').classList.add('hide'); $('hud').classList.remove('hide'); if (IS_TOUCH) $('touch').classList.remove('hide');
  PROPS.forEach(p => { if (S.broken.includes(p.id) && !p.broken) { p.broken = true; p.t = 9; p.mesh.rotation.x = Math.PI / 2; p.mesh.position.x += 1; } });
  P.onFoot = true; worldStart(); P.rig.root.visible = true; mode = 'play';
  if (S.level >= 2 && fresh) startLevelIntro(); else if (fresh || !S.seenIntro) { S.seenIntro = true; talk([['hal', 'Welcome back. Day 1468 under the Dome.'], ['nigel', 'Tonight: Zeke needs money. Zeke always needs money.'], ['hal', 'Odd jobs, Nigel. Every one of them odder than the last.'], ['beef', 'Woof. (TRANSLATION: "Walk to the yellow ! and press ACT. Drive with W/S or GAS/BRAKE. Smash stuff for coins. Do not smash too much stuff.")']]); }
}
// ---------- interactions ----------
function interactables() {
  const L = []; const ns = nextStory();
  if (!MS) {
    if (ns) { const n = NPCS[ns.giver]; L.push({ x: n.x, z: n.z, r: 5, label: 'TALK: ' + ns.title, go: () => offerMission(ns), npc: n }); }
    const LL = LV(); for (const [n, ri] of raceSlots()) { const v = NPCS[LEVELS[n].raceGiver]; L.push({ x: v.x, z: v.z, r: 5, label: (ri >= 0 ? 'STREET RACE ' + (ri + 1) + '/3' : 'REPLAY STREET RACE 3') + ' (' + LEVELS[n].side + ')', go: () => offerRace(n, ri >= 0 ? ri : 2), npc: v, race: true }); }
    L.push({ x: LL.garage[0], z: LL.garage[1], r: 5, label: (S.level === 1 ? "ZEKE'S GARAGE" : 'GARAGE') + ' (CARS / REPAIR)', go: () => carShop('garage') });
    const sg = NPCS[LL.shopGiver]; if (!(ns && ns.giver === LL.shopGiver)) L.push({ x: sg.x, z: sg.z, r: 5, label: (S.level === 1 ? "BRICK'S MARKET" : S.level === 3 ? "JUNE'S STALL" : "MARCUS'S GUY") + ' (OUTFITS)', go: () => brickShop() });
    if (S.level === 1) L.push({ x: NPCS.vern.x, z: NPCS.vern.z, r: 4, label: "BUY VERN'S TOW TRUCK", go: () => carShop('garage'), hide: !(ns && ns.giver !== 'vern') || S.cars.includes('tow') });
    BOOTHS.forEach(b => L.push({ x: b.x, z: b.z + 1.5, r: 4, label: 'PHONE BOOTH: CALL A CAR', go: () => carShop('booth') }));
  }
  if (P.onFoot) GAGS.forEach(g => L.push({ x: g.x, z: g.z, r: 3.5, label: 'GAG: ' + g.name, go: () => { g.run(); if (!S.gags.includes(g.i)) { S.gags.push(g.i); addCoins(15); toast('GAG FOUND ' + S.gags.length + '/' + GAGS.length, 1.5); save(); } } }));
  return L.filter(i => !i.hide);
}
let curAct = null;
function updateInteract() {
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
  curAct = null; let bd = 1e9;
  if (P.onFoot || Math.abs(carSpeed(car)) < 6) for (const it of interactables()) { const d = dist2(px, pz, it.x, it.z), r = it.r * (P.onFoot ? 1 : 1.6); if (d < r * r && d < bd) { bd = d; curAct = it; } }
  if (P.onFoot && !curAct && car && dist2(P.x, P.z, car.x, car.z) < 25) curAct = { label: 'GET IN: ' + car.def.name, go: enterCar };
  const pr = $('prompt');
  if (curAct && mode === 'play') { pr.classList.remove('hide'); pr.textContent = (IS_TOUCH ? '[ACT] ' : '[E] ') + curAct.label; } else pr.classList.add('hide');
  const ns = nextStory();
  if (markerSprite) { const g = ns && !MS ? NPCS[ns.giver] : null; markerSprite.visible = !!g; if (g) markerSprite.position.set(g.x, 5 + Math.sin(performance.now() / 300) * 0.4, g.z); }
}
// ---------- player on foot ----------
function updateFoot(dt, t) {
  const camYaw = camState.yaw;
  let mx = inp.mx, mz = inp.mz; const l = Math.hypot(mx, mz);
  const run = inp.hand || l > 0.95 && IS_TOUCH;
  const spd = (run ? 11 : 7) * Math.min(1, l);
  if (l > 0.1) {
    // camera-relative: forward = camera look direction
    const fx = Math.sin(camYaw), fz = Math.cos(camYaw), rx = -fz, rz = fx;
    const dx = (fx * -mz + rx * mx) / Math.max(1, l), dz = (fz * -mz + rz * mx) / Math.max(1, l);
    P.x += dx * spd * dt; P.z += dz * spd * dt; const ty = Math.atan2(dx, dz); P.yaw += angWrap(ty - P.yaw) * Math.min(1, dt * 12);
  }
  const o = { x: P.x, z: P.z }; collideStatic(o, 0.5); P.x = o.x; P.z = o.z;
  // jump / double jump
  if (inp.jumpP) { if (P.ground) { P.vy = 9.5; P.ground = false; P.jumps = 1; tone(500, 0.1, 'square', 0.06); } else if (P.jumps < 2) { P.vy = 8.5; P.jumps = 2; tone(700, 0.1, 'square', 0.06); } }
  P.vy -= 26 * dt; P.y += P.vy * dt; { const gh21 = gH21(P.x, P.z); if (P.y <= gh21 || (P.ground && P.vy <= 0 && P.y < gh21 + 0.5)) { P.y = gh21; P.vy = 0; P.ground = true; P.jumps = 0; } else if (P.y > gh21 + 0.5) P.ground = false; }
  // kick
  if (inp.kickP && P.kickT <= 0) { P.kickT = 0.35; tone(220, 0.08, 'square', 0.08);
    const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), kx = P.x + fx * 1.5, kz = P.z + fz * 1.5;
    for (const p of PROPS) if (!p.broken && dist2(p.x, p.z, kx, kz) < 4.5) { if (p.type === 'boulder') { p.x += fx * 1.5; p.z += fz * 1.5; p.mesh.position.set(p.x, 0, p.z); } else smashProp(p, fx * 9, fz * 9, true); }
    for (const pd of PEDS) if (pd.down <= 0 && dist2(pd.x, pd.z, kx, kz) < 3) { pd.mood5 = null; bonkPed(pd, fx * 6, fz * 6); }
  }
  P.kickT -= dt;
  const r = P.rig; r.root.position.set(P.x, P.y, P.z); r.root.rotation.y = P.yaw; animRig(r, dt, P.ground ? spd : 0, t);
  if (!P.ground) { r.legL.rotation.x = -0.6; r.legR.rotation.x = 0.3; r.armL.rotation.x = r.armR.rotation.x = -2.4; if (P.jumps === 2) r.root.rotation.x = 0; }
  if (P.kickT > 0) { r.legR.rotation.x = -1.6 * Math.sin((0.35 - P.kickT) / 0.35 * Math.PI); }
}
// ---------- camera ----------
const camState = { yaw: Math.PI, dist: 10, h: 4.5, drag: 0, dragT: 0, mode: 0, x: 0, y: 10, z: 0 };
function updateCamera(dt) {
  if (inp.camDrag) { if (P.onFoot) { camState.base = (camState.base ?? P.yaw) + inp.camDrag; camState.dragT = 1.2; } else { camState.drag += inp.camDrag; camState.dragT = 2; } inp.camDrag = 0; }
  camState.dragT -= dt; if (camState.dragT < 0) camState.drag *= Math.exp(-dt * 3);
  let tx, tz, ty, base;
  if (P.onFoot) { tx = P.x; tz = P.z; ty = P.y + 1.35; { const ml = Math.hypot(inp.mx, inp.mz), fw = ml > 0.1 ? -inp.mz / ml : 0; if (camState.drag) { camState.base = (camState.base ?? P.yaw) + camState.drag; camState.drag = 0; } if (fw > 0.35 && camState.dragT < 0) camState.base = lerpAng(camState.base ?? P.yaw, P.yaw, dt * 1.5 * fw); } base = camState.base ?? P.yaw; }
  else { tx = car.x; tz = car.z; { const g21 = gH21(car.x, car.z); ty = 1.6 + g21 + ((car.y || 0) - g21) * 0.5; } const sp = carSpeed(car); base = sp < -2 ? car.yaw : Math.atan2(car.vx, car.vz) * (Math.hypot(car.vx, car.vz) > 4 ? 1 : 0) || car.yaw; if (Math.hypot(car.vx, car.vz) <= 4) base = car.yaw; camState.base = lerpAng(camState.base ?? base, base, dt * 4); base = camState.base; }
  camState.yaw = base + camState.drag;
  const far = [1, 1.4, 0.7][camState.mode];
  const dist = (P.onFoot ? 6.2 : 10 + Math.min(4, Math.abs(carSpeed(car)) * 0.08)) * far, h = (P.onFoot ? 2.7 : 4.6) * far;
  let camLift = 0;
  let cx = tx - Math.sin(camState.yaw) * dist, cz = tz - Math.cos(camState.yaw) * dist;
  // camera collision: never sit inside a building (the toon outline hulls would fill the screen)
  for (let i = 1; i <= 12; i++) { const f = i / 12, x = lerp(tx, cx, f), z = lerp(tz, cz, f); let hit = false;
    for (const c of COLL) if (x > c.x0 - 0.6 && x < c.x1 + 0.6 && z > c.z0 - 0.6 && z < c.z1 + 0.6) { hit = true; break; }
    if (!hit) for (const c of CIRC) { const rr = c.r > 2 ? c.r + 0.8 : c.r > 1.1 ? c.r + 2.4 : 0; if (rr && dist2(x, z, c.x, c.z) < rr * rr) { hit = true; break; } }
    if (hit) { const g = Math.max(0.12, (i - 1) / 12); camLift = (1 - g) * 3.2; cx = lerp(tx, cx, g); cz = lerp(tz, cz, g); break; } }
  const k = Math.min(1, dt * (P.onFoot ? 8 : 6));
  camState.x = lerp(camState.x, cx, k); camState.z = lerp(camState.z, cz, k); camState.y = lerp(camState.y, ty + h + camLift, k);
  { const ra = rampAt(camState.x, camState.z); const minY = (ra ? ra[0] : 0) + 1.4; if (camState.y < minY) camState.y = minY; }
  camera.position.set(camState.x + (shakeA ? rand(-1, 1) * shakeA : 0), camState.y + (shakeA ? rand(-1, 1) * shakeA : 0), camState.z);
  camera.lookAt(tx, ty + 0.8, tz); shakeA = Math.max(0, shakeA - dt * 2);
  sun.position.set(tx + 40, 80, tz + 25); sun.target.position.set(tx, 0, tz);
}
function lerpAng(a, b, t) { return a + angWrap(b - a) * Math.min(1, t); }
// ---------- HUD ----------
const mini = $('mini'), mg = mini.getContext('2d');
function drawMinimap() {
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, W = mini.width, sc = 1.3;
  mg.save(); mg.fillStyle = '#203020'; mg.fillRect(0, 0, W, W); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc);
  mg.drawImage(MAPIMG, -(px - MAP_X0), -(pz - MAP_Z0));
  const dot = (x, z, c, r = 4) => { mg.fillStyle = c; mg.beginPath(); mg.arc(x - px, z - pz, r / sc * 1.6, 0, 7); mg.fill(); };
  const ns = nextStory(); if (ns && !MS) dot(NPCS[ns.giver].x, NPCS[ns.giver].z, '#ffd040', 6);
  const LL = LV(); if (!MS) dot(NPCS[LL.raceGiver].x, NPCS[LL.raceGiver].z, '#40ff80', 5);
  dot(LL.garage[0], LL.garage[1], '#ffffff', 4); dot(NPCS[LL.shopGiver].x, NPCS[LL.shopGiver].z, '#20e0e8', 4); BOOTHS.forEach(b => dot(b.x, b.z, '#6090ff', 3));
  HR.cops.forEach(c => dot(c.x, c.z, (performance.now() / 150 | 0) % 2 ? '#ff2020' : '#2040ff', 5));
  if (MS && MS.target) dot(MS.target[0], MS.target[1], '#ff4060', 7);
  if (!P.onFoot && car) {} else if (car) dot(car.x, car.z, '#e0a820', 3);
  mg.restore();
  mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(W / 2, W / 2 - 9); mg.lineTo(W / 2 - 6, W / 2 + 6); mg.lineTo(W / 2 + 6, W / 2 + 6); mg.fill();
}
let hudT = 0;
function updateHUD(dt) {
  $('money').textContent = '$' + S.coins + (S.debt ? '  (owe $' + S.debt + ')' : '');
  $('hrbar').style.width = HR.v + '%'; $('hr').classList.toggle('full', HR.chase);
  $('carbar').style.width = Math.max(0, car.hp) + '%'; $('carbar').style.background = car.hp > 50 ? '#5f5' : car.hp > 25 ? '#fd4' : '#f44';
  $('clock').textContent = fmtTime(S.time);
  hudT -= dt; if (hudT < 0) { hudT = 0.25; $('where').textContent = zoneName(P.onFoot ? P.x : car.x, P.onFoot ? P.z : car.z); }
  $('speed').innerHTML = P.onFoot ? '' : Math.round(Math.abs(carSpeed(car)) * 2.237) + '<small> MPH</small>';
  drawMinimap();
  // objective arrow (sits just under the mission panel so it never overlaps on phones)
  const ar = $('arrow'); const gp = $('gig'); if (!gp.classList.contains('hide')) ar.style.top = (gp.getBoundingClientRect().bottom + 10) + 'px';
  if (MS && MS.target) { const ang = Math.atan2(MS.target[0] - (P.onFoot ? P.x : car.x), MS.target[1] - (P.onFoot ? P.z : car.z)); const rel = -angWrap(ang - camState.yaw); ar.classList.remove('hide'); ar.style.transform = 'rotate(' + rel + 'rad)'; } else ar.classList.add('hide');
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.opacity = 0; }
  if (sayT > 0) { sayT -= dt; if (sayT <= 0 && mode !== 'talk') $('talk').classList.add('hide'); }
  if (newsT > 0) { newsT -= dt; if (newsT <= 0) $('news').classList.add('hide'); }
  floatT -= dt;
  // touch labels
  if (IS_TOUCH) { $('bGas').textContent = P.onFoot ? 'KICK' : 'GAS'; $('bBrake').textContent = P.onFoot ? 'JUMP' : 'BRAKE'; $('bHand').textContent = P.onFoot ? 'RUN' : 'DRIFT'; }
}
// ---------- menus ----------
function pauseMenu() {
  openPanel('<h2>PAUSED</h2><p>Chapter ' + S.level + ': <b>' + LV().name + '</b> starring ' + LV().starName + '</p><button class="btn" id="mRes">RESUME</button><button class="btn alt" id="mMap">MAP</button><button class="btn alt" id="mProg">LEVEL PROGRESS</button><button class="btn alt" id="mLedger">CHAOS LEDGER</button><button class="btn alt" id="mPhoto">PHOTO MODE</button><button class="btn alt" id="mSet">SETTINGS</button><button class="btn alt" id="mCtl">CONTROLS</button>' + (MS ? '<button class="btn alt" id="mAbort">ABANDON MISSION</button>' : '') + '<button class="btn alt" id="mQuit">SAVE &amp; QUIT TO TITLE</button>');
  $('mRes').onclick = closePanel; $('mMap').onclick = showMap; $('mProg').onclick = () => { openPanel('<h2>PROGRESS</h2>' + progressHTML() + '<button class="btn" id="pB">BACK</button>'); $('pB').onclick = pauseMenu; };
  $('mLedger').onclick = showLedger; $('mPhoto').onclick = () => { closePanel(); togglePhoto(); }; $('mSet').onclick = showSettings; $('mCtl').onclick = () => showControls(false);
  if ($('mAbort')) $('mAbort').onclick = () => { closePanel(); failMission('You walked off the job.'); };
  $('mQuit').onclick = () => { save(); location.reload(); };
}
function showMap() {
  const c = document.createElement('canvas'); c.width = MAP_W; c.height = MAP_H; c.style.width = '100%'; c.style.borderRadius = '10px'; const g = c.getContext('2d'); g.drawImage(MAPIMG, 0, 0);
  g.font = 'bold 13px sans-serif'; g.textAlign = 'center';
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; g.fillStyle = '#000'; g.fillText(L.name, L.x - MAP_X0 + 1, L.z - MAP_Z0 - 9); g.fillStyle = '#fff'; g.fillText(L.name, L.x - MAP_X0, L.z - MAP_Z0 - 10); }
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z; g.fillStyle = '#ff4060'; g.beginPath(); g.arc(px - MAP_X0, pz - MAP_Z0, 7, 0, 7); g.fill();
  const ns = nextStory(); if (ns) { const n = NPCS[ns.giver]; g.fillStyle = '#ffd040'; g.font = 'bold 22px sans-serif'; g.fillText('!', n.x - MAP_X0, n.z - MAP_Z0 + 8); }
  openPanel('<h2>MAP</h2><div id="mapHold"></div><p><small>Red: you • Yellow !: next mission • West: Mistake Bay under Mayor Glenn&#39;s Dome • East: Pocket Lantern under King Bibi&#39;s Dome • Gold squares: King Bibi&#39;s gates</small></p><button class="btn" id="pB">BACK</button>');
  $('mapHold').appendChild(c); $('pcard').style.width = 'min(900px,96vw)'; $('pB').onclick = () => { $('pcard').style.width = ''; pauseMenu(); };
}
function showLedger() {
  const counts = {}; PROPS.forEach(p => { if (p.broken && p.def.v) { counts[p.def.name] = (counts[p.def.name] || 0) + 1; } });
  let h = '<h2>CHAOS LEDGER</h2><p>The town remembers. (Glenn\'s signs grow back. Temporarily.)</p>'; let tot = 0;
  Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([n, c]) => { const v = PROPS.find(p => p.def.name === n).def.v * c; tot += v; h += '<div class="row">' + n + ' ×' + c + '<b>$' + v + '</b></div>'; });
  h += '<div class="row">Neighbors bonked (they\'re fine) <b>' + S.bonked + '</b></div><div class="row">Todd chases <b>' + S.chases + '</b> • busts <b>' + S.busts + '</b></div><div class="row"><b>Damages, per Vern</b><b>$' + tot + ' • ★★☆☆☆</b></div><button class="btn" id="pB">BACK</button>';
  openPanel(h); $('pB').onclick = pauseMenu;
}
function showSettings() {
  const q = ['LOW', 'MEDIUM', 'HIGH'];
  openPanel('<h2>SETTINGS</h2><div class="row">Graphics<button class="btn" id="sQ">' + q[settings.quality] + '</button></div><div class="row">Sound volume<button class="btn" id="sV">' + Math.round(settings.vol * 100) + '%</button></div><div class="row">Music<button class="btn" id="sM">' + Math.round(settings.music * 100) + '%</button></div><div class="row">Screen shake<button class="btn" id="sS">' + (settings.shake ? 'ON' : 'OFF') + '</button></div><button class="btn" id="pB">BACK</button>');
  $('sQ').onclick = () => { settings.quality = (settings.quality + 1) % 3; applyQuality(); saveSettings(); showSettings(); };
  $('sV').onclick = () => { settings.vol = settings.vol >= 1 ? 0 : Math.round((settings.vol + 0.2) * 10) / 10; if (AU.master) AU.master.gain.value = settings.vol; saveSettings(); showSettings(); };
  $('sM').onclick = () => { settings.music = settings.music >= 1 ? 0 : Math.round((settings.music + 0.25) * 100) / 100; if (AU.musGain) AU.musGain.gain.value = settings.music * 0.35; saveSettings(); showSettings(); };
  $('sS').onclick = () => { settings.shake = !settings.shake; saveSettings(); showSettings(); };
  $('pB').onclick = pauseMenu;
}
function saveSettings() { try { localStorage.setItem('oddjobs_settings', JSON.stringify(settings)); } catch (e) { } }
try { Object.assign(settings, JSON.parse(localStorage.getItem('oddjobs_settings') || '{}')); applyQuality(); } catch (e) { }
function showControls(fromTitle) {
  const h = '<h2>HOW TO PLAY</h2><p>Talk to the cast (yellow <b>!</b>), take the job, then drive. Smash props and crates for coins, spend them on cars and outfits. Smash too much and the Hit &amp; Run meter fills: Officer Todd gives chase. Three bumps from Todd = BUSTED.</p>' +
    '<h3>Keyboard + mouse</h3><ul><li>Drive: W/S or arrows, A/D steer, Space drift</li><li>On foot: WASD move, Shift run, Space jump (twice = double jump), F or click kick</li><li>E: talk / get in / get out / gags • C: camera • M: map • Esc: pause • H: horn • P: photo mode • drag mouse: look</li></ul>' +
    '<h3>Xbox controller</h3><ul><li>Driving: left stick steer • RT gas • LT brake / reverse • A or B drift • X or L3 horn • Y get out</li><li>On foot: left stick move • A jump (twice = double jump) • X use tool / kick • B run • LB next tool • Y talk / enter / get in</li><li>Both: right stick look • R3 recentre camera • RB or D-pad right camera • Menu pause • View or D-pad up map • D-pad down chaos ledger • D-pad left photo mode</li><li>Menus: D-pad or left stick to move • A select • B back. Rumble can be switched off in Settings.</li></ul>' +
    '<h3>Touch</h3><ul><li>Stick: steer / move • GAS/BRAKE in a car • KICK/JUMP on foot • ACT: talk, enter, exit • DRIFT/RUN • swipe the screen to look</li></ul><button class="btn" id="pB">' + (fromTitle ? 'CLOSE' : 'BACK') + '</button>';
  if (fromTitle) { $('pcard').innerHTML = h; $('panel').classList.remove('hide'); $('pB').onclick = () => $('panel').classList.add('hide'); } else { openPanel(h); $('pB').onclick = pauseMenu; }
}
function togglePhoto() {
  if (mode === 'photo') { mode = 'play'; $('hud').classList.remove('hide'); if (IS_TOUCH) $('touch').classList.remove('hide'); $('photo').classList.add('hide'); }
  else { mode = 'photo'; $('hud').classList.add('hide'); $('touch').classList.add('hide'); $('photo').classList.remove('hide'); camState.dragT = 999; }
}
// ---------- main loop ----------
let last = performance.now(), T = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  readInput();
  if (mode === 'title') { const a = T * 0.1; camera.position.set(-120 + Math.cos(a) * 180, 90, Math.sin(a) * 150); camera.lookAt(-60, 0, 0); renderer.render(scene, camera); return; }
  if (keys.KeyF) inp.kickP = !!pressedKick(); 
  // routing of buttons
  inp.jumpP = false; inp.kickP = inp.kickP || false;
  if (mode === 'talk') { if (inp.actP || inp.hornP && false) nextTalk(); }
  else if (mode === 'menu') { if (inp.menuP) closePanel(); }
  else if (mode === 'photo') { if (inp.menuP || inp.photoP) togglePhoto(); inp.camDrag += lookSign25() * inp.steer * dt * 1.5; }
  else if (mode === 'play') {
    if (inp.menuP) pauseMenu(); else if (inp.mapP) { pauseMenu(); showMap(); } else if (inp.ledgerP) { pauseMenu(); showLedger(); } else if (inp.photoP) togglePhoto();
    if (inp.camP) camState.mode = (camState.mode + 1) % 3;
    if (inp.hornP && !P.onFoot) { SFX.horn(); honkReact(); }
    if (P.onFoot) { inp.jumpP = !!(footJump); inp.kickP = !!(footKick); }
    if (inp.actP) { if (curAct) curAct.go(); else if (!P.onFoot) { if (MS && !MS.m.isEscape && Math.abs(carSpeed(car)) > 2) {} else exitCar(); } }
  }
  footJump = footKick = false;
  const sim = mode === 'play';
  if (sim) {
    S.time = (S.time + dt / 60 * 1.2) % 24; if ((T * 10 | 0) % 5 === 0) applyTime(S.time);
    if (!P.onFoot) {
      const imp = driveCar(car, dt, { throttle: inp.throttle, brake: inp.brake, steer: inp.steer, hand: inp.hand }, { up: {} });
      car.lastImp = imp; if (imp > 6) { SFX.crash(); shake(Math.min(0.6, imp * 0.04)); damageCar(imp * 0.9); car.bv += Math.min(5, imp * 0.3); crashReact(); }
      P.x = car.x; P.z = car.z;
    } else { updateFoot(dt, T); if (car) { car.vx *= 0.9; car.vz *= 0.9; } }
    // bouncy suspension
    car.bv += (-car.bounce * 60 - car.bv * 6) * dt; car.bounce += car.bv * dt; const B = car.mesh.userData.body; B.position.y = car.bounce * 0.15; B.scale.y = 1 - car.bounce * 0.05;
    updateProps(dt); updatePeds(dt, T); updateTraffic(dt); updateCoins(dt); updateCollectibles(dt, T);
    updateMission(dt); updateHR(dt); updateInteract(); ambientCast(dt); updateCarDamage(car, dt); updateCarAnim(dt);
    if (lanternPulse > 0 && FXM.lantern) { lanternPulse -= dt; FXM.lantern.material.emissiveIntensity = 1 + Math.abs(Math.sin(T * 6)) * 2; FXM.lantern.scale.setScalar(7.6 * (1 + Math.sin(T * 6) * 0.08)); }
    if (louieZoom > 0 && NPCS.louie) { louieZoom -= dt; const n = NPCS.louie; const a = T * 4; n.rig.root.position.set(n.x + Math.cos(a) * 5, 0, n.z + 6 + Math.sin(a) * 4); n.rig.root.rotation.y = -a; animRig(n.rig, dt, 9, T); if (louieZoom <= 0) n.rig.root.position.set(n.x, 0, n.z); }
    const nsx = nextStory(); const cpx = camera.position.x, cpz = camera.position.z; for (const id in NPCS) { const n = NPCS[id]; { const dl = Math.sqrt(dist2(cpx, cpz, n.x, n.z)); n.label.visible = dl > 11; n.lblS = n.lblS || n.label.scale.x; const ks = clamp(dl / 50, 0.42, 1); n.label.scale.set(n.lblS * ks, n.lblS * ks * 96 / 512, 1); } if (mode === 'talk' && $('talk').querySelector('.who').textContent === CAST[id].name && !n.rig.act) rigAct(n.rig, 'talk', 0.5); if (!IS_TOUCH || dist2(cpx, cpz, n.x, n.z) < 12000) animRig(n.rig, dt, 0, T); n.rig.wave = !!(nsx && nsx.giver === id && !MS); }
    if (gagSpin > 0 && FXM.wheel) { gagSpin -= dt; FXM.wheel.rotation.y += dt * gagSpin * 8; }
    const md = HR.chase ? 'chase' : (S.time > 20 || S.time < 6) ? 'night' : 'day'; musicTick(md);
    if (AU.engGain) { const sp = P.onFoot ? 0 : Math.abs(carSpeed(car)); AU.engGain.gain.value = P.onFoot ? 0 : 0.05 * settings.vol + inp.throttle * 0.03; AU.eng.frequency.value = 45 + sp * 3.5; }
  } else if (AU.engGain) AU.engGain.gain.value = 0;
  if (mode !== 'title') { updateCamera(dt); updateHUD(dt); }
  renderer.render(scene, camera);
}
let footJump = false, footKick = false;
function pressedKick() { return false; }
window.addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space') footJump = true; if (e.code === 'KeyF') footKick = true; });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && P.onFoot && mode === 'play') footKick = true; });
['bGas', 'bBrake'].forEach(id => $(id).addEventListener('touchstart', () => { if (P.onFoot) { if (id === 'bGas') footKick = true; else footJump = true; } }, { passive: true }));
// gamepad: A jumps on foot (Y acts), X kicks
let gpPrevFoot = [];
setInterval(() => { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected); if (!gp) return; const b = i => gp.buttons[i] && gp.buttons[i].pressed; if (mode === 'play' && P.onFoot && b(0) && !gpPrevFoot[0]) footJump = true; if (mode === 'play' && P.onFoot && b(2) && !gpPrevFoot[2]) footKick = true; gpPrevFoot = [b(0), b(1), b(2)]; }, 16);
// ---------- debug hooks for tests ----------
window.__oj = { PERF6, renderer, settings, applyQuality: () => applyQuality(), shotNPC: (id, d) => shotNPC(id, d), camOff: () => { CAMSHOT = null; }, NPCS_: () => NPCS, PERF, camera, COLL, CIRC, world, TRAFFIC, ROADS, RG, 
  get S() { return S; }, get P() { return P; }, get car() { return car; }, get MS() { return MS; }, get HR() { return HR; }, get mode() { return mode; }, L1, RACES, PROPS, NPCS,
  start: () => startGame(true),
  startMission: i => { if (mode === 'talk') { talkQ = []; nextTalk(); } closePanel(); S.mDone = i; startMission(LV().missions[i]); },
  startRace: i => { closePanel(); startMission(raceMission(LV().races[i], i)); }, setChapter: n => { closePanel(); setChapter(n); }, switchStar, aerial: v => { AERIAL = v; }, zoneName: (x, z) => zoneName(x, z), lanternDomePush, acts: () => interactables(), C5, T5, VIG, EGGS5, GIG, GIGS, startGig, endGig, mapImg: () => MAPIMG, WINDOWS6, LANDMARKS, setShot: s => { CAMSHOT = s || null; }, explodeCar, tipPorta, news: l => news(l), radioAd, chaosRaw: (a) => chaos(a), PEDS, CARDS, DRONES, GAGS, offerRace, LV, RAMPS, damage: n => damageCar(n),
  win: () => winMission(), skipTalk: () => { while (mode === 'talk') nextTalk(); },
  enter: () => { if (P.onFoot) enterCar(); }, tp: (x, z, yaw = 0) => { const o = P.onFoot ? P : car; for (let k = 0; k < 40; k++) { if (!COLL.some(c => x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1)) break; z += 1.5; } o.x = x; o.z = z; if (!P.onFoot) { car.yaw = yaw; car.vx = car.vz = 0; syncCarMesh(car); } },
  setHR: v => { HR.v = 0; chaos(v); }, setClock, togglePhoto, showMap, carShop, brickShop, pauseMenu, closePanel,
};
boot();
