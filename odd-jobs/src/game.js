// ===== game.js: state, player, systems, HUD =====
let S = {}; function save() { } function load() { return false; } function hasSave() { return false; } // real versions: openworld.js
const P = { onFoot: true, x: -215, z: -8, y: 0, vy: 0, yaw: Math.PI, jumps: 0, kickT: 0, rig: null, sp: 0, ground: true };
let car = null; // the player's current car (always in the world)
let mode = 'title'; // title | play | talk | menu | photo
let MS = null; // running mission
const HR = { v: 0, idle: 0, chase: false, cops: [], hits: 0, slow: 0, cool: 0 };
const OUTFITS = [
  { name: 'Default Hoodie', price: 0, top: 0xe0a820, bot: 0x3a4a6a },
  { name: '"SHIPPED IT" Tee', price: 150, top: 0x222222, bot: 0x3a4a6a },
  { name: 'Monday Wedding Suit', price: 300, top: 0xf0f0f0, bot: 0x303030, vest: 0x303030 },
  { name: '3:04 AM Pajamas', price: 200, top: 0x6080d0, bot: 0x6080d0 },
];
// ---------- player rig ----------
function spawnCar(type, x, z, yaw) {
  if (car) world.remove(car.mesh);
  car = makeCar(type, x, z, yaw); S.car = type; return car;
}
// ---------- coins ----------
const COINS = []; const coinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12); const coinMat = new THREE.MeshLambertMaterial({ color: 0xffd030, emissive: 0xaa7000, emissiveIntensity: 0.6 });
function spawnCoins(x, z, n, y = 1) {
  for (let i = 0; i < n; i++) {
    if (COINS.length > 140) { const o = COINS.shift(); world.remove(o.mesh); }
    const m = new THREE.Mesh(coinGeo, coinMat); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); world.add(m);
    const a = Math.random() * 6.28, s = 2 + Math.random() * 4;
    COINS.push({ mesh: m, x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 6 + Math.random() * 5, life: 25, delay: 0.4 });
  }
}
function addCoins(n) {
  if (S.debt > 0) { const d = Math.min(S.debt, n); S.debt -= d; n -= d; if (d && Math.random() < 0.15) toast('BRICK COLLECTED $' + d + '\n(the other half)', 1.2); }
  S.coins += n;
}
function updateCoins(dt) {
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, mag = P.onFoot ? 4 : 7;
  for (let i = COINS.length - 1; i >= 0; i--) {
    const c = COINS[i]; c.life -= dt; c.delay -= dt;
    c.vy -= 22 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt;
    if (c.y < 0.5) { c.y = 0.5; c.vy = Math.abs(c.vy) * 0.4; c.vx *= 0.7; c.vz *= 0.7; }
    const d2 = dist2(c.x, c.z, px, pz);
    if (c.delay < 0 && d2 < mag * mag) { c.x = lerp(c.x, px, dt * 10); c.z = lerp(c.z, pz, dt * 10); }
    if (c.delay < 0 && d2 < 2.2) { addCoins(1); tone(1200 + Math.random() * 300, 0.05, 'square', 0.05); world.remove(c.mesh); COINS.splice(i, 1); continue; }
    if (c.life < 0) { world.remove(c.mesh); COINS.splice(i, 1); continue; }
    c.mesh.position.set(c.x, c.y, c.z); c.mesh.rotation.z += dt * 6; c.mesh.visible = c.life > 3 || (c.life * 8 | 0) % 2 === 0;
  }
}
// ---------- Hit & Run ----------
function chaos(amount, why) {
  if (MS && MS.m.noHR) { HR.idle = 0; return; }
  HR.v = Math.min(100, HR.v + amount); HR.idle = 0;
  if (HR.v >= 100 && !HR.chase && !(MS && MS.m.noCops)) startChase();
}
function startChase() {
  HR.chase = true; HR.hits = 0; HR.slow = 0; S.chases++;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
  for (let i = 0; i < 2; i++) { const pt = roadPointNear(px, pz, 70 + i * 25, i); const c = makeCar('cruiser', pt[0], pt[1], 0); c.yaw = Math.atan2(px - c.x, pz - c.z); HR.cops.push(c); }
  say('todd', pick(['Halt. Mayor\'s orders. I think.', 'Papers. Snacks. All of it, on the ground.', 'You\'re under... something. I\'ll look it up.']), 2.5);
}
function endChase(busted) {
  HR.chase = false; HR.cops.forEach(c => world.remove(c.mesh)); HR.cops = []; HR.v = 0;
  if (AU.sirenGain) AU.sirenGain.gain.value = 0;
  if (busted) {
    S.busts++; const fine = Math.min(S.coins, 50); S.coins -= fine;
    toast('BUSTED!\nFined $' + fine, 2.5); SFX.fail();
    say('todd', pick(['I wrote it up. Under CAUSE I put "Mayor\'s orders." Then a question mark.', 'Move along. Me. I\'ll move along.', 'He is going to be so mad at me. Fine paid. Go.']), 3);
    if (MS && !MS.m.isEscape) failMission('You got busted.');
  } else if (!(MS && MS.m.isEscape)) { toast('LOST THEM', 1.5); say('todd', 'I have to go guard a thing.', 2); }
}
function roadPointNear(x, z, dmin, k = 0) {
  let best = null, bd = 1e9; const cands = [];
  for (const [x1, z1, x2, z2] of ROADS) for (let t = 0; t <= 1; t += 0.05) { const px = lerp(x1, x2, t), pz = lerp(z1, z2, t); const d = Math.hypot(px - x, pz - z); if (d > dmin) cands.push([Math.abs(d - dmin), px, pz]); }
  cands.sort((a, b) => a[0] - b[0]); const c = cands[Math.min(k * 3, cands.length - 1)] || [0, x + dmin, z]; return [c[1], c[2]];
}
function updateHR(dt) {
  HR.idle += dt; HR.cool -= dt;
  if (!HR.chase) { if (HR.idle > 3) HR.v = Math.max(0, HR.v - 6 * dt); return; }
  const tx = P.onFoot ? P.x : car.x, tz = P.onFoot ? P.z : car.z;
  let nearest = 1e9;
  for (const c of HR.cops) {
    const d = Math.hypot(c.x - tx, c.z - tz); nearest = Math.min(nearest, d);
    const lead = P.onFoot ? 0 : clamp(d / 30, 0, 1.2);
    copDrive(c, tx + (P.onFoot ? 0 : car.vx * lead), tz + (P.onFoot ? 0 : car.vz * lead), d, d < 15 ? 22 : c.def.max * (MS && MS.m.isEscape ? 0.95 : 0.9), dt);
    const lr = (performance.now() / 120 | 0) % 2; if (c.mesh.userData.lightR) { c.mesh.userData.lightR.material.emissiveIntensity = lr ? 1.5 : 0.1; c.mesh.userData.lightB.material.emissiveIntensity = lr ? 0.1 : 1.5; }
    if (!P.onFoot) { const imp = carCarCollide(car, c); if (imp > 2 && HR.cool < 0) { HR.hits++; HR.cool = 0.8; SFX.crash(); shake(0.5); toast('TODD BUMP ' + HR.hits + '/3', 0.8); damageCar(imp * 1.5); } }
    else if (d < 3) { HR.hits = 3; }
  }
  if (!P.onFoot && carSpeed(car) < 3 && nearest < 7) HR.slow += dt; else HR.slow = Math.max(0, HR.slow - dt);
  if (HR.hits >= 3 || HR.slow > 2) { endChase(true); return; }
  HR.v = Math.max(0, HR.v - (nearest > 90 ? 14 : nearest > 45 ? 5 : 1.5) * dt);
  if (HR.v <= 0) endChase(false);
  if (AU.sirenGain) { AU.sirenGain.gain.value = 0.025 * settings.vol * clamp(1 - nearest / 160, 0, 1); AU.siren.frequency.value = 650 + Math.sin(performance.now() / 200) * 180; }
}
// ---------- AI driving ----------
function carCarCollide(a, b) {
  const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), R = a.r + b.r;
  if (d >= R || d < 0.001) return 0;
  const nx = dx / d, nz = dz / d, ma = a.def.mass, mb = b.def.mass, ov = R - d;
  a.x += nx * ov * mb / (ma + mb); a.z += nz * ov * mb / (ma + mb); b.x -= nx * ov * ma / (ma + mb); b.z -= nz * ov * ma / (ma + mb);
  const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (rv >= 0) return 0;
  const j = -(1.6) * rv / (1 / ma + 1 / mb);
  a.vx += j / ma * nx; a.vz += j / ma * nz; b.vx -= j / mb * nx; b.vz -= j / mb * nz;
  a.bv += Math.min(4, -rv * 0.25); b.bv += Math.min(4, -rv * 0.25);
  syncCarMesh(a); syncCarMesh(b);
  return -rv;
}
function damageCar(n) {
  car.hp -= n * (MS && MS.m.fragile ? 0.6 : 1);
  if (car.hp <= 0) {
    car.hp = 100; toast('TOTALED!\nZeke: "It works on my machine."', 2); SFX.crash(); spawnCoins(car.x, car.z, 0);
    car.vx = car.vz = 0; car.bv = 6;
    if (MS && !MS.m.isRace) failMission('Your car got totaled.');
  }
}
// ---------- props ----------
function smashProp(p, vx, vz, byFoot) {
  if (p.broken) return;
  if (p.type === 'boulder') return;
  p.broken = true; p.vx = vx * 0.9 + rand(-2, 2); p.vz = vz * 0.9 + rand(-2, 2); p.vy = 5 + Math.hypot(vx, vz) * 0.25; p.spin = rand(-8, 8); p.t = 0;
  S.smashed++; SFX.bonk(); spawnCoins(p.x, p.z, p.type === 'crate' ? 6 : p.type === 'lamp' ? 4 : 2);
  chaos(p.type === 'glennsign' ? 7 : 5);
  if (MS && MS.m.onSmash) MS.m.onSmash(MS, p);
}
function updateProps(dt) {
  const ox = P.onFoot ? null : car;
  for (const p of PROPS) {
    if (p.broken) {
      if (p.t < 3) { p.t += dt; p.vy -= 22 * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.mesh.position.y = Math.max(0, p.mesh.position.y + p.vy * dt); if (p.mesh.position.y <= 0) { p.vx *= 0.6; p.vz *= 0.6; p.vy = Math.abs(p.vy) * 0.3; } p.mesh.rotation.x = Math.min(Math.PI / 2, p.mesh.rotation.x + Math.abs(p.spin) * dt * 0.4); p.mesh.rotation.y += p.spin * dt * 0.2; p.mesh.position.x = p.x; p.mesh.position.z = p.z; }
      continue;
    }
    if (ox) {
      if ((ox.y || 0) > 1.6) continue; const r = p.r + ox.r; if (Math.abs(p.x - ox.x) > r || Math.abs(p.z - ox.z) > r) continue;
      if (dist2(p.x, p.z, ox.x, ox.z) < r * r) {
        if (p.type === 'boulder') { const dx = p.x - ox.x, dz = p.z - ox.z, d = Math.hypot(dx, dz) || 1; p.x = ox.x + dx / d * r; p.z = ox.z + dz / d * r; ox.vx *= 0.9; ox.vz *= 0.9; p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.x += 0.1; continue; }
        const sp = Math.hypot(ox.vx, ox.vz);
        if (sp > 3) { smashProp(p, ox.vx, ox.vz); ox.vx *= 0.93; ox.vz *= 0.93; ox.bv += 1.2; }
      }
    }
  }
}
// ---------- pedestrians ----------
function updatePeds(dt, t) {
  const pc = P.onFoot ? null : car;
  for (const p of PEDS) {
    if (p.down > 0) {
      p.down -= dt;
      if (p.fly) { p.fly.vy -= 22 * dt; p.x += p.fly.vx * dt; p.z += p.fly.vz * dt; p.y = Math.max(0, (p.y || 0) + p.fly.vy * dt); p.fly.vx *= 0.98; p.fly.vz *= 0.98; p.rig.root.rotation.x = lerp(p.rig.root.rotation.x, -Math.PI / 2, dt * 6); p.rig.root.rotation.y += p.fly.spin * dt; if (p.y <= 0 && p.fly.vy < 0) { p.fly.vx *= 0.3; p.fly.vz *= 0.3; } }
      if (p.down <= 0) { p.fly = null; p.y = 0; p.rig.root.rotation.x = 0; rigAct(p.rig, 'angry', 1.6); pedGetUp(p); }
      p.rig.root.position.set(p.x, p.y || 0, p.z); continue;
    }
    // walk
    const [x1, z1, x2, z2] = p.road, len = Math.hypot(x2 - x1, z2 - z1) || 1;
    let near = 1e9; if (pc) near = Math.hypot(pc.x - p.x, pc.z - p.z);
    let sp = (near < 14 && Math.hypot(pc.vx, pc.vz) > 8) ? p.sp * 2.5 : p.sp; sp = pedMood(p, sp, dt); if (sp === -1) { if (pc && (pc.y || 0) < 1.6 && near < pc.r + 0.8 && Math.hypot(pc.vx, pc.vz) > 3) { p.mood5 = null; bonkPed(p, pc.vx, pc.vz); } continue; }
    p.t += p.dir * sp * dt / len; if (p.t > 1 || p.t < 0) { p.dir *= -1; p.t = clamp(p.t, 0, 1); }
    const px = p.x, pz = p.z; pedPos(p);
    const yaw = Math.atan2(p.x - px, p.z - pz); if (isFinite(yaw) && (p.x !== px || p.z !== pz)) p.rig.root.rotation.y = yaw;
    p.rig.root.position.set(p.x, 0, p.z); animRig(p.rig, dt, p.rig.act ? 0 : sp, t); if (p.rig.act) { p.t -= p.dir * sp * dt / len; }
    if (pc && (pc.y || 0) < 1.6 && near < pc.r + 0.8) { const s = Math.hypot(pc.vx, pc.vz); if (s > 3) bonkPed(p, pc.vx, pc.vz); }
  }
}
function bonkPed(p, vx, vz) {
  for (const q of PEDS) if (q !== p && q.down <= 0 && dist2(q.x, q.z, p.x, p.z) < 400) rigAct(q.rig, Math.random() < 0.5 ? 'angry' : 'shrug', 1.5);
  p.down = 3.2; p.fly = { vx: vx * 0.8, vz: vz * 0.8, vy: 6 + Math.hypot(vx, vz) * 0.2, spin: rand(-6, 6) }; p.y = 0.01;
  S.bonked++; SFX.bonk(); SFX.laugh(); chaos(18); spawnCoins(p.x, p.z, 1); shake(0.3);
}
let floatT = 0;
function floatLine(who, txt) { if (mode !== 'play' || floatT > 0) return; floatT = 3; say({ name: who, col: '#ddd' }, txt, 2.2); }
// ---------- traffic ----------
// ---------- drones / cards / gags / booths ----------
const DRONES = [], CARDS = [], GAGS = [], BOOTHS = [];
function droneMesh() { const g = new THREE.Group(); box(1.4, 0.5, 1.4, 0x30343c, 0, 0, 0, g); sph(0.35, 0xff2020, 0, -0.2, 0.6, g, { emissive: 0xff0000, emissiveIntensity: 1.2 }); [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].forEach(([x, z]) => cyl(0.45, 0.06, 0xaaaaaa, x, 0.3, z, g)); return g; }
function updateCollectibles(dt, t) {
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, py = P.onFoot ? P.y : 0;
  for (const d of DRONES) {
    if (d.dead) { if (d.mesh.visible) { d.vy -= 20 * dt; d.mesh.position.y += d.vy * dt; d.mesh.rotation.z += dt * 5; if (d.mesh.position.y < -2) d.mesh.visible = false; } continue; }
    d.mesh.position.y = 2.2 + Math.sin(t * 2 + d.i) * 0.3; d.mesh.rotation.y += dt;
    const hitR = P.onFoot ? (P.kickT > 0 ? 2.4 : 0) : car.r + 1.2;
    const hy = P.onFoot ? Math.abs(py + 1 - d.mesh.position.y) < 2 : true;
    if (hitR && hy && dist2(px, pz, d.x, d.z) < hitR * hitR) { d.dead = true; d.vy = 6; S.drones.push(d.i); SFX.crash(); spawnCoins(d.x, d.z, 10, 2); toast('DATA CENTER DRONE SMASHED\n' + S.drones.length + ' / ' + DRONES.length, 1.6); save(); }
  }
  for (const c of CARDS) {
    if (S.cards.includes(c.i)) continue; c.mesh.rotation.y += dt * 2; c.mesh.position.y = 1.8 + Math.sin(t * 3) * 0.2;
    if (dist2(px, pz, c.x, c.z) < 9) { S.cards.push(c.i); c.mesh.visible = false; SFX.win(); toast('COLLECTOR CARD ' + S.cards.length + '/' + CARDS.length + '\n' + c.title, 2); say({ name: 'CARD: ' + c.title, col: '#ffd866' }, c.text, 4); save(); }
  }
  for (const p of PICKUPS) {
    if (p.got) continue; p.mesh.rotation.y += dt * 2;
    if (dist2(px, pz, p.x, p.z) < 9) { p.got = true; p.mesh.visible = false; S.notes.push(p.kind + p.i); SFX.coin(); addCoins(10);
      if (p.kind === 'patch') say({ name: 'PATCH NOTE', col: '#9fd8ff' }, PATCH_NOTES[p.i], 3.5); else say('diane', DIANE_NOTES[p.i], 3.5); save(); }
  }
}
// ---------- dialogue / toasts ----------
let talkQ = [], talkDone = null, sayT = 0;
function lineOf(who) { return typeof who === 'string' ? CAST[who] : who; }
function showTalk(who, txt) { const c = lineOf(who); $('talk').classList.remove('hide'); $('talk').querySelector('.who').textContent = c.name; $('talk').querySelector('.who').style.color = c.col === '#ffffff' || c.col === '#f4ead8' || c.col === '#ddd' ? '#555' : c.col; $('talk').querySelector('.txt').textContent = txt; }
function talk(lines, done) { talkQ = lines.slice(); talkDone = done; mode = 'talk'; nextTalk(); }
function nextTalk() {
  if (!talkQ.length) { $('talk').classList.add('hide'); mode = 'play'; const d = talkDone; talkDone = null; if (d) d(); return; }
  const [w, t] = talkQ.shift(); showTalk(w, t); SFX.blip();
}
$('talk').addEventListener('click', () => { if (mode === 'talk') nextTalk(); });
function say(who, txt, secs = 2.5) { if (mode === 'talk') return; showTalk(who, txt); sayT = secs; }
let toastT = 0;
function toast(t, secs = 1.5) { const e = $('toast'); e.textContent = t; e.style.opacity = 1; toastT = secs; }
let shakeA = 0; function shake(a) { if (settings.shake) shakeA = Math.max(shakeA, a); }
// ---------- news ----------
let newsT = 0;
function news(line) {
  const e = $('news'); e.classList.remove('hide'); e.querySelector('.ln').textContent = line;
  e.querySelector('.tk').textContent = 'DAY 1468 UNDER THE DOME • PROPS SMASHED: ' + S.smashed + ' • NEIGHBORS BONKED (THEY\'RE FINE): ' + S.bonked + ' • BUSTS: ' + S.busts + ' • VERN\'S REVIEW: ★★☆☆☆ • HOLD THAT NOTE! TONIGHT AT 8';
  newsT = 7;
}
// ---------- day / night ----------
const SKY_DAY = new THREE.Color(0x8fd0ff), SKY_DUSK = new THREE.Color(0xffa070), SKY_NIGHT = new THREE.Color(0x0c1430), tmpC = new THREE.Color();
function applyTime(h) {
  const a = (h / 24) * Math.PI * 2 - Math.PI / 2; const el = Math.sin(a); // -1 midnight, 1 noon
  const day = clamp((el + 0.15) / 0.5, 0, 1), dusk = clamp(1 - Math.abs(el) / 0.3, 0, 1);
  tmpC.copy(SKY_NIGHT).lerp(SKY_DAY, day).lerp(SKY_DUSK, dusk * 0.5);
  scene.background = tmpC.clone(); scene.fog.color.copy(tmpC);
  sun.intensity = 0.15 + day * 1.5; sun.color.setHSL(0.1, 0.6, 0.6 + day * 0.3);
  hemi.intensity = 0.35 + day * 0.6;
  const night = 1 - day; LAMP_MAT.emissiveIntensity = night * 1.4; WIN_MAT.emissiveIntensity = night * 0.9; HEAD_MAT.emissiveIntensity = 0.2 + night * 1.5;
  if (FXM.lantern) FXM.lantern.material.emissiveIntensity = 0.6 + night * 1.2;
  if (stars) stars.material.opacity = night;
}
let stars = null;
function buildSky() {
  const g = new THREE.BufferGeometry(), n = 500, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = Math.random() * 6.28, ph = Math.random() * 1.3; a[i * 3] = Math.cos(th) * Math.sin(ph) * 600; a[i * 3 + 1] = Math.cos(ph) * 600; a[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * 600; }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(stars);
}
function fmtTime(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); return ((hh + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' AM' : ' PM'); }

// ---------- car damage: dents, loose parts, smoke ----------
const SMOKE = []; const smokeMat = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.6, depthWrite: false });
function updateCarDamage(c, dt) {
  const st = c.hp < 25 ? 3 : c.hp < 50 ? 2 : c.hp < 75 ? 1 : 0;
  if ((c.dmgStage || 0) < st) { c.dmgStage = st; const B = c.mesh.userData.body;
    const dent = box(1.2, 0.3, 0.8, 0x3a3a3a, rand(-0.5, 0.5), 1.55, 1.4, B); dent.rotation.set(rand(-0.5, 0.5), rand(-0.6, 0.6), rand(-0.5, 0.5));
    if (st >= 2) { const bump = box(2.1, 0.35, 0.3, 0x777777, 0, 0.55, 2.2, B); bump.rotation.z = 0.35; bump.rotation.x = 0.2; c.mesh.userData.bump = bump; }
    if (st >= 3) { B.rotation.y = 0.04; const h = box(1.6, 0.12, 1.4, 0x444444, 0, 1.75, 1.2, B); h.rotation.x = -0.6; }
  }
  if (c.mesh.userData.bump) c.mesh.userData.bump.rotation.z = 0.35 + Math.sin(T * 14) * 0.05 * Math.min(1, Math.hypot(c.vx, c.vz) / 10);
  if (c.hp < 45 && (c.smokeT = (c.smokeT || 0) - dt) < 0) { c.smokeT = c.hp < 25 ? 0.06 : 0.15; const [fx, fz] = carFwd(c);
    const m = new THREE.Mesh(geoSph, smokeMat.clone()); m.scale.setScalar(0.6); m.position.set(c.x + fx * 1.8, (c.y || 0) + 1.6, c.z + fz * 1.8); m.userData.noOutline = true; world.add(m); if (c.hp < 25) m.material.color.set(0x222222); SMOKE.push({ m, t: 0 }); if (SMOKE.length > 60) { world.remove(SMOKE.shift().m); } }
  for (let i = SMOKE.length - 1; i >= 0; i--) { const s = SMOKE[i]; s.t += dt; s.m.position.y += dt * 2.2; s.m.scale.setScalar(0.6 + s.t * 1.8); s.m.material.opacity = Math.max(0, 0.6 - s.t * 0.4); if (s.t > 1.5) { world.remove(s.m); SMOKE.splice(i, 1); } }
}
