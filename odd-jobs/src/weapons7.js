// ===== weapons7.js (pass 7): THE TOOL BELT. Cartoon weapons from our own world: plumbing, farm stand, gas station, garden. =====
// No guns. Everything is a tool somebody in Mistake Bay or Pocket Lantern already owns.
const WPN7 = {
  fists: { name: 'FEET', short: 'KICK', icon: '🦶', verb: 'KICK', kind: 'kick', owner: null, blurb: 'Free. Always on you. Todd calls it "assault with a shoe".' },
  plunger: { name: "BRICK'S PLUNGER", short: 'PLUNGE', icon: '🪠', verb: 'PLUNGE', kind: 'melee', owner: 'brick', reach: 2.4, arc: 1.1, pow: 9, cd: 0.32, combo: 3, col: 0xd83030,
    blurb: 'Three-hit combo. The third hit is a FULL FLUSH: it suctions everyone close and yanks them in.', get: "Drain Daddies. We go deep. That one's a loaner, bro. Half up front.", words: ['PLUNGE!', 'FULL FLUSH!', 'SHLOOP!', 'BACKFLOW!'] },
  wrench: { name: "MARCUS'S PIPE WRENCH", short: 'WRENCH', icon: '🔧', verb: 'SWING', kind: 'melee', owner: 'marcus', reach: 2.8, arc: 1.2, pow: 17, cd: 0.75, heavy: true, col: 0x9aa4b0,
    blurb: 'Slow, heavy, loud. Dents cars on contact. Two good swings and a car blows a gasket.', get: "Lefty loosey, bro. Righty also loosey if you swing it hard enough. Built different.", words: ['BLOWN GASKET!', 'LEFTY LOOSEY!', 'P-TRAP!', 'CLONK!'] },
  skillet: { name: "JUNE'S CAST IRON SKILLET", short: 'SKILLET', icon: '🍳', verb: 'BONK', kind: 'melee', owner: 'june', reach: 2.3, arc: 1.3, pow: 12, cd: 0.5, clang: true, col: 0x2a2a2a,
    blurb: 'A satisfying CLANG. Knocks a neighbor clean into next week. Also deflects slaps.', get: "That's a write-up. That's your ninth. On the tenth, I get the shovel. Take the skillet.", words: ['CLANG!', 'WRITE-UP!', 'SERVICE!', 'SEAR!'] },
  rake: { name: "ERIN'S GARDEN RAKE", short: 'RAKE', icon: '🧹', verb: 'SWEEP', kind: 'spin', owner: 'erin', reach: 3.3, pow: 10, cd: 0.7, col: 0x5aa040,
    blurb: 'A full spin. Hits everyone around you. Erin calls it "OFF MY BEDS".', get: 'Nice and steady. Bring it back clean. OFF MY BEDS means off my beds.', words: ['OFF MY BEDS!', 'MULCHED!', 'COMPOST!', 'NICE AND STEADY!'] },
  snake: { name: 'DRAIN SNAKE (PATCHED)', short: 'SNAKE', icon: '🪱', verb: 'YANK', kind: 'snake', owner: 'zeke', reach: 15, cd: 0.9, col: 0x3a3a3a,
    blurb: "Zeke's patch made it 40% longer. Grabs a neighbor or a prop from far away and yanks it to you. Free estimate: a few coins.", get: 'Patch notes: snake now 40% longer. Also it might be a feature. Works on my machine.', words: ['FREE ESTIMATE!', 'YOINK!', 'SNAKED!', 'CTRL Z!'] },
  jet: { name: 'FLOW PROS HYDRO JET', short: 'JET', icon: '💦', verb: 'SPRAY', kind: 'jet', owner: 'marcus', tank: 100, col: 0x30a0e0,
    blurb: 'Hold to spray. Pushes people, props and even traffic. Tops off at any hydrant. Smash a hydrant for a geyser.', get: 'All gas, bro. Well. All water. Hydrants top it off. Do not tell Hank about the hydrants.', words: ['SPLOOSH!', 'WATER FEATURE!', 'MAIN SHUTOFF!', 'HOSED!'] },
  zucchini: { name: 'COUNTY ZUCCHINI', short: 'ZUKE', icon: '🥒', verb: 'THROW', kind: 'throw', owner: 'june', ammo: 6, cd: 0.6, col: 0x3a8a30,
    blurb: 'Won county. Twice. Has an agent. Lob it and it bursts, knocking down everybody close and wrecking cars.', get: "My zucchini won county. Twice. It has an agent. Throw it like you mean it.", words: ['COUNTY!', 'DINNER IS SERVED!', 'STAMPEDE!', 'SQUASHED!'] },
  slushie: { name: "VERN'S BLUE SLUSHIE", short: 'SLUSHIE', icon: '🥤', verb: 'THROW', kind: 'throw', owner: 'vern', ammo: 8, cd: 0.45, col: 0x3080ff,
    blurb: 'It has been "blue" for nine years. Freezes people solid and spins out cars, Todd included.', get: 'Welcome to Gas-N-Go. Don\'t. The slushie has been blue for nine years. Two stars.', words: ['BRAIN FREEZE!', 'BLUE!', 'TWO STARS!', 'WET FLOOR!'] },
  selfie: { name: "WILL'S SELFIE STICK", short: 'SELFIE', icon: '🤳', verb: 'FLASH', kind: 'flash', owner: 'will', reach: 3, pow: 7, cd: 1.6, col: 0x40d0c0,
    blurb: 'Long reach, plus a SELFIE FLASH that dazes everyone in front of you and blinds Todd for a few seconds.', get: 'Shipped it. That flash is a feature, not a bug. Do not post the blurry ones.', words: ['SELFIE FLASH!', 'PANORAMA!', 'SHIPPED IT!', 'BLURRY!'] },
  cooler: { name: "GARY'S COOLER", short: 'COOLER', icon: '🧊', verb: 'TOSS', kind: 'shoot', owner: 'gary', ammo: 24, cd: 0.18, col: 0xe03030,
    blurb: 'A COLD ONE, many times, quickly. (Gary nods once.)', get: '(Gary looks at the cooler. Gary looks at you. Gary nods once.)', words: ['A COLD ONE!', 'YEP.', 'BONK!', 'VAN\'S OUTSIDE!'] },
};
const WPN7_ORDER = ['fists', 'plunger', 'wrench', 'skillet', 'rake', 'snake', 'jet', 'zucchini', 'slushie', 'selfie', 'cooler'];
const WIPEOUT7 = ['TWO STARS', 'GUTTER BALL', 'HELD IN CONTEMPT', 'DRANK THE LAKE', 'THE HOUSE WINS', 'SCRAPED', 'SOLD', 'PATCH NOTES: YOU LOST', 'TEMPORARILY DOWN', 'WOULD NOT RECOMMEND'];
const W7 = { t: 0, cd: 0, combo: 0, comboT: 0, atkT: 0, atkDur: 0.3, spin: 0, mesh: null, rigOf: null, meshKey: '', proj: [], fx: [], words: [], drops: [], spray: false, geysers: [], pickups: [], tip: 0, insideWarn: 0 };
const fx7Root = new THREE.Group(); scene.add(fx7Root); // kept out of `world` so the static merge never swallows moving bits
function w7() {
  if (!S.wpn7) S.wpn7 = { owned: ['fists'], ammo: {}, cur: 'fists', seen: [] };
  const s = S.wpn7; if (!s.owned.includes('fists')) s.owned.unshift('fists'); if (!WPN7[s.cur] || !s.owned.includes(s.cur)) s.cur = 'fists'; return s;
}
function curW7() { return WPN7[w7().cur]; }
function ammoOf7(k) { const d = WPN7[k]; if (d.kind === 'jet') return w7().ammo[k] ?? d.tank; if (d.ammo) return w7().ammo[k] ?? d.ammo; return Infinity; }
function giveW7(k, quiet) {
  const s = w7(), d = WPN7[k]; const fresh = !s.owned.includes(k);
  if (fresh) { s.owned.push(k); s.owned.sort((a, b) => WPN7_ORDER.indexOf(a) - WPN7_ORDER.indexOf(b)); }
  if (d.kind === 'jet') s.ammo[k] = d.tank; else if (d.ammo) s.ammo[k] = d.ammo;
  s.cur = k; SFX.coin(); tone(784, 0.12, 'square', 0.08, 0.12);
  if (!quiet) {
    toast((fresh ? 'NEW TOOL: ' : 'RESTOCKED: ') + d.icon + ' ' + d.name + '\n' + (IS_TOUCH ? 'Tap the tool button to switch' : 'Q or 1-0 to switch • F / click to use'), 2.6);
    if (fresh && d.owner && CAST[d.owner]) { talk([[d.owner, d.get], [LV().star, 'TOOL BELT: ' + d.blurb]]); }
  }
  updWpnHud7(); save(); return fresh;
}
function cycleW7(dir = 1, toKey) {
  const s = w7(); if (toKey) { if (s.owned.includes(toKey)) s.cur = toKey; } else { const i = s.owned.indexOf(s.cur); s.cur = s.owned[(i + dir + s.owned.length) % s.owned.length]; }
  W7.combo = 0; tone(520, 0.05, 'square', 0.05); updWpnHud7(); const d = curW7(); if (P.onFoot && mode === 'play') toast(d.icon + ' ' + d.name, 0.9);
}
// ---------- held meshes (hang from the hand, point along -y like the arm) ----------
function wMesh7(k) {
  const g = new THREE.Group(), d = WPN7[k];
  const T = (o) => { o.traverse(m => { if (m.isMesh) m.castShadow = false; }); return o; };
  switch (k) {
    case 'plunger': cyl(0.05, 1.1, 0xb07840, 0, -0.55, 0, g); { const cup = cone(0.26, 0.32, 0xd83030, 0, -1.2, 0, g); cup.rotation.x = Math.PI; } break;
    case 'wrench': box(0.12, 1.0, 0.08, 0x8a949e, 0, -0.5, 0, g); box(0.34, 0.16, 0.1, 0x9aa4b0, 0.08, -1.04, 0, g); box(0.1, 0.24, 0.1, 0x9aa4b0, 0.2, -0.92, 0, g); box(0.14, 0.34, 0.1, 0xc03028, 0, -0.18, 0, g); break;
    case 'skillet': cyl(0.05, 0.55, 0x2a2a2a, 0, -0.28, 0, g); { const pan = cyl(0.36, 0.08, 0x252525, 0, -0.85, 0, g); pan.rotation.z = Math.PI / 2; const in2 = cyl(0.3, 0.09, 0x3a3a3a, 0, -0.85, 0, g); in2.rotation.z = Math.PI / 2; } break;
    case 'rake': cyl(0.045, 1.6, 0xb08850, 0, -0.75, 0, g); box(0.7, 0.07, 0.07, 0x5aa040, 0, -1.55, 0, g); for (let i = 0; i < 6; i++) box(0.04, 0.2, 0.04, 0x5aa040, -0.3 + i * 0.12, -1.66, 0.04, g); break;
    case 'snake': { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 14), M(0x3a3a3a)); t.position.set(0, -0.3, 0.1); g.add(t); box(0.14, 0.3, 0.14, 0xffc020, 0, -0.1, 0, g); cyl(0.04, 0.5, 0x3a3a3a, 0, -0.75, 0, g); sph(0.07, 0xc0c0c0, 0, -1.0, 0, g); break; }
    case 'jet': box(0.18, 0.32, 0.18, 0xffd030, 0, -0.12, 0, g); cyl(0.07, 0.8, 0x30a0e0, 0, -0.6, 0, g); cyl(0.11, 0.12, 0x404040, 0, -1.02, 0, g); { const tk = cyl(0.2, 0.6, 0x30a0e0, 0, 0.2, -0.45, g); tk.rotation.x = 0.2; } break;
    case 'zucchini': { const z = new THREE.Mesh(geoSph, M(0x3a8a30)); z.scale.set(0.22, 0.6, 0.22); z.position.y = -0.3; g.add(z); sph(0.08, 0xf0c020, 0, 0, 0, g); break; }
    case 'slushie': cyl(0.17, 0.42, 0x3080ff, 0, -0.18, 0, g); cyl(0.19, 0.06, 0xffffff, 0, 0.04, 0, g); cyl(0.02, 0.3, 0xff3050, 0.05, 0.2, 0, g); break;
    case 'selfie': cyl(0.03, 1.3, 0x222222, 0, -0.65, 0, g); box(0.34, 0.18, 0.03, 0x40d0c0, 0, -1.35, 0.03, g); box(0.28, 0.13, 0.01, 0x9ff8ff, 0, -1.35, 0.05, g, { emissive: 0x40d0c0, emissiveIntensity: 0.6 }); break;
    case 'cooler': box(0.6, 0.4, 0.4, 0xe03030, 0, -0.25, 0.1, g); box(0.62, 0.08, 0.42, 0xffffff, 0, -0.02, 0.1, g); box(0.3, 0.05, 0.06, 0xffffff, 0, 0.06, 0.1, g); break;
    default: return null;
  }
  return T(g);
}
function syncHeld7() {
  if (!P.rig) return; const k = P.onFoot ? w7().cur : 'none'; const key = k + '|' + P.rig.root.uuid;
  if (key === W7.meshKey) return; W7.meshKey = key;
  if (W7.mesh && W7.mesh.parent) W7.mesh.parent.remove(W7.mesh); W7.mesh = null;
  if (k === 'none' || k === 'fists') return;
  const m = wMesh7(k); if (!m) return; const arm = P.rig.armR; let hy = -0.7;
  const lb = arm.children.find(c => c.isMesh); if (lb) hy = lb.position.y * 2 - 0.08;
  m.position.set(0, hy, 0.06); m.rotation.x = 0.25; arm.add(m); W7.mesh = m;
}
// ---------- comic words + particles ----------
const WORDTEX7 = {};
function wordTex7(txt, col) {
  const key = txt + col; if (WORDTEX7[key]) return WORDTEX7[key];
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  let fs = 96; g.font = '900 ' + fs + 'px "Trebuchet MS", Impact, sans-serif'; while (g.measureText(txt).width > 480 && fs > 30) { fs -= 6; g.font = '900 ' + fs + 'px "Trebuchet MS", Impact, sans-serif'; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#1a1420'; g.strokeText(txt, 256, 82); g.fillStyle = col; g.fillText(txt, 256, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; WORDTEX7[key] = t; return t;
}
function word7(x, y, z, txt, col = '#ffd23a', sc = 3.2) {
  if (W7.words.length > 7) { const o = W7.words.shift(); fx7Root.remove(o.s); o.s.material.dispose(); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTex7(txt, col), transparent: true, depthTest: false, fog: false })); s.renderOrder = 20;
  s.position.set(x, y, z); s.scale.set(sc, sc * 160 / 512, 1); fx7Root.add(s); W7.words.push({ s, t: 0, sc });
}
function puff7(x, y, z, col, n = 6, spd = 5, life = 0.6, size = 0.35, grav = -6) {
  for (let i = 0; i < n; i++) {
    if (W7.fx.length > 140) { const o = W7.fx.shift(); fx7Root.remove(o.m); }
    const m = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false })); m.scale.setScalar(size); m.position.set(x, y, z); fx7Root.add(m);
    const a = Math.random() * 6.28, u = Math.random(); W7.fx.push({ m, t: 0, life: life * rand(0.7, 1.2), v: [Math.cos(a) * spd * u, rand(0.4, 1) * spd, Math.sin(a) * spd * u], g: grav, s0: size });
  }
}
function tickFx7(dt) {
  for (let i = W7.fx.length - 1; i >= 0; i--) { const f = W7.fx[i]; f.t += dt; const k = f.t / f.life; if (k >= 1) { fx7Root.remove(f.m); f.m.material.dispose(); W7.fx.splice(i, 1); continue; }
    f.v[1] += f.g * dt; f.m.position.x += f.v[0] * dt; f.m.position.y = Math.max(0.05, f.m.position.y + f.v[1] * dt); f.m.position.z += f.v[2] * dt; f.m.material.opacity = 0.9 * (1 - k); f.m.scale.setScalar(f.s0 * (1 + k * 0.6)); }
  for (let i = W7.words.length - 1; i >= 0; i--) { const w = W7.words[i]; w.t += dt; const k = w.t / 1.1; if (k >= 1) { fx7Root.remove(w.s); w.s.material.dispose(); W7.words.splice(i, 1); continue; }
    w.s.position.y += dt * 1.6; const pop = k < 0.12 ? 0.6 + k / 0.12 * 0.6 : 1.2 - Math.min(0.2, (k - 0.12)); w.s.scale.set(w.sc * pop, w.sc * pop * 160 / 512, 1); w.s.material.opacity = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; }
}
// ---------- ped status: frozen in blue ice / dazed by a selfie flash ----------
function freezePed7(p, secs, kind) {
  if (p.down > 0) return; p.mood5 = null; p.frz7 = Math.max(p.frz7 || 0, secs); p.frzK7 = kind;
  if (!p.ice7) { const g = new THREE.Group(); if (kind === 'ice') { const b = new THREE.Mesh(geoBox, new THREE.MeshBasicMaterial({ color: 0x80c8ff, transparent: true, opacity: 0.45, depthWrite: false })); b.scale.set(1.5, 2.9, 1.3); b.position.y = 1.4; g.add(b); }
    else { for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: 0xffe040 })); s.scale.setScalar(0.22); s.userData.a = i * 2.09; g.add(s); } g.userData.stars = true; }
    p.rig.root.add(g); p.ice7 = g; }
  rigAct(p.rig, kind === 'ice' ? 'shrug' : 'facepalm', secs);
}
function unfreeze7(p) { if (p.ice7) { p.rig.root.remove(p.ice7); p.ice7 = null; } p.frz7 = 0; }
const _up7 = updatePeds;
updatePeds = function (dt, t) {
  const keep = []; for (const p of PEDS) if (p.frz7 > 0) { if (p.down > 0) { unfreeze7(p); continue; } keep.push([p, p.t, p.x, p.z, p.rig.root.rotation.y]); }
  _up7(dt, t);
  for (const [p, pt, x, z, ry] of keep) { p.t = pt; p.x = x; p.z = z; p.rig.root.position.set(x, 0, z); p.rig.root.rotation.y = ry; p.frz7 -= dt;
    if (p.ice7 && p.ice7.userData.stars) p.ice7.children.forEach((s, i) => { const a = T * 5 + s.userData.a; s.position.set(Math.cos(a) * 0.6, 3.3, Math.sin(a) * 0.6); });
    if (p.frz7 <= 0) { unfreeze7(p); floatLine(p.P.name, pick(['My TEETH are cold.', 'Who does that?', 'That was a brand new shirt.', 'I am telling Todd. Todd will do nothing.'])); } }
};
// ---------- hits ----------
function hitPed7(p, fx, fz, pow, d) {
  if (p.down > 0) return false; if (p.frz7 > 0) unfreeze7(p);
  bonkPed(p, fx * pow, fz * pow); S.wpnHits7 = (S.wpnHits7 || 0) + 1;
  const wd = Math.random() < 0.22 ? pick(WIPEOUT7) : pick(d.words || ['BONK!']); word7(p.x, 2.6, p.z, wd, Math.random() < 0.5 ? '#ffd23a' : '#ff7ad8');
  puff7(p.x, 1.4, p.z, 0xfff0a0, 5, 4, 0.4, 0.25);
  return true;
}
function hitCar7(c, fx, fz, dmg, d) {
  if (!c || c.dead5 || c === car) return;
  c.vx = (c.vx || 0) + fx * dmg * 0.25; c.vz = (c.vz || 0) + fz * dmg * 0.25; c.dmg5 = (c.dmg5 || 0) + dmg;
  if (c.mesh && c.dmg5 > 18) smokePuff(c.x, 1.6, c.z); word7(c.x, 3, c.z, pick(d.words || ['CLONK!']), '#ffb040'); chaos(HR.cops.includes(c) ? 14 : 8);
  if (c.dmg5 > (HR.cops.includes(c) ? 70 : 45)) explodeCar(c);
}
function inArc7(ox, oz, yaw, x, z, reach, arc) { const dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz); if (d > reach) return false; if (arc >= Math.PI) return true; return Math.abs(angWrap(Math.atan2(dx, dz) - yaw)) < arc || d < 0.9; }
function allCars7() { return TRAFFIC.concat(HR.cops); }
// aim assist: face the best target in front of the camera (generous on phones)
function aim7(range) {
  if (Math.hypot(inp.mx, inp.mz) < 0.1) P.yaw = lerpAng(P.yaw, camState.yaw, 0.85);
  let best = null, bs = 1e9; const lim = IS_TOUCH ? 0.75 : 0.5;
  const test = (x, z, w) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > range || d < 0.5) return; const a = Math.abs(angWrap(Math.atan2(dx, dz) - P.yaw)); if (a > lim) return; const s = a * 6 + d * 0.15 + w; if (s < bs) { bs = s; best = [x, z]; } };
  for (const p of PEDS) if (p.down <= 0 && p.rig.root.visible) test(p.x, p.z, p.frz7 > 0 ? 2 : 0);
  for (const c of allCars7()) if (!c.dead5) test(c.x, c.z, 1);
  if (best) P.yaw = Math.atan2(best[0] - P.x, best[1] - P.z);
  return best;
}
function meleeHit7(d, spin) {
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), reach = d.reach, arc = spin ? Math.PI : d.arc; let n = 0;
  for (const p of PEDS) if (p.down <= 0 && inArc7(P.x, P.z, P.yaw, p.x, p.z, reach + 0.4, arc)) { const dx = p.x - P.x, dz = p.z - P.z, l = Math.hypot(dx, dz) || 1; if (hitPed7(p, spin ? dx / l : fx, spin ? dz / l : fz, d.pow, d)) n++; }
  for (const pr of PROPS) if (!pr.broken && inArc7(P.x, P.z, P.yaw, pr.x, pr.z, reach + 0.6, arc)) { if (pr.type === 'boulder') { if (d.heavy) { pr.x += fx * 2; pr.z += fz * 2; pr.mesh.position.set(pr.x, 0, pr.z); word7(pr.x, 2.2, pr.z, pick(['GERALD!', 'NOT GERALD!']), '#c0c0c0'); } } else { smashProp(pr, fx * d.pow * 0.8, fz * d.pow * 0.8, true); n++; } }
  for (const o of T5.portas) if (!o.tipped && inArc7(P.x, P.z, P.yaw, o.x, o.z, reach + 0.8, arc)) { tipPorta(o, fx, fz); n++; }
  if (d.heavy || d.kind === 'melee') for (const c of allCars7()) if (inArc7(P.x, P.z, P.yaw, c.x, c.z, reach + 1.6, arc)) { hitCar7(c, fx, fz, d.heavy ? 24 : 6, d); n++; }
  if (n) { shake(d.heavy ? 0.45 : 0.25); if (d.clang) { tone(1400, 0.25, 'triangle', 0.12); tone(2100, 0.18, 'triangle', 0.06, 0.02); } else if (d.heavy) { tone(110, 0.18, 'square', 0.15); noise(0.12, 0.3, 700); } else SFX.bonk(); }
  else tone(d.heavy ? 140 : 260, 0.08, 'triangle', 0.06);
  return n;
}
function plungerPull7() {
  let n = 0; for (const p of PEDS) if (p.down <= 0 && dist2(p.x, p.z, P.x, P.z) < 49) { const dx = P.x - p.x, dz = P.z - p.z, l = Math.hypot(dx, dz) || 1; bonkPed(p, dx / l * 9, dz / l * 9); n++; }
  puff7(P.x, 0.6, P.z, 0x9fd8ff, 14, 7, 0.5, 0.3, -2); word7(P.x, 3, P.z, 'FULL FLUSH!', '#9fd8ff', 4); noise(0.3, 0.35, 500); tone(90, 0.3, 'sine', 0.15); return n;
}
function snake7(d) {
  const ox = P.x, oz = P.z; aim7(d.reach); const yaw = P.yaw;
  let best = null, bd = 1e9, kind = null;
  for (const p of PEDS) if (p.down <= 0 && p.rig.root.visible && inArc7(ox, oz, yaw, p.x, p.z, d.reach, 0.32)) { const q = dist2(p.x, p.z, ox, oz); if (q < bd) { bd = q; best = p; kind = 'ped'; } }
  if (!best) for (const pr of PROPS) if (!pr.broken && pr.type !== 'boulder' && inArc7(ox, oz, yaw, pr.x, pr.z, d.reach, 0.3)) { const q = dist2(pr.x, pr.z, ox, oz); if (q < bd) { bd = q; best = pr; kind = 'prop'; } }
  const tx = best ? best.x : ox + Math.sin(yaw) * d.reach, tz = best ? best.z : oz + Math.cos(yaw) * d.reach;
  const len = Math.hypot(tx - ox, tz - oz), line = new THREE.Mesh(geoCyl, M(0x2a2a2a)); line.scale.set(0.08, len, 0.08); line.position.set((ox + tx) / 2, 1.3, (oz + tz) / 2); line.rotation.set(Math.PI / 2, 0, 0); line.rotation.order = 'YXZ'; line.rotation.y = yaw; fx7Root.add(line);
  W7.drops.push({ m: line, t: 0.22 }); noise(0.2, 0.2, 3000); tone(300, 0.15, 'sawtooth', 0.06);
  if (kind === 'ped') { const dx = ox - best.x, dz = oz - best.z, l = Math.hypot(dx, dz) || 1; bonkPed(best, dx / l * 12, dz / l * 12); const take = 2 + (Math.random() * 4 | 0); addCoins(take); word7(best.x, 2.6, best.z, 'FREE ESTIMATE +$' + take, '#7dff8a', 3.6); }
  else if (kind === 'prop') { smashProp(best, (ox - best.x) * 0.9, (oz - best.z) * 0.9, true); word7(best.x, 2, best.z, pick(d.words), '#ffd23a'); }
}
function flash7(d) {
  aim7(10); const yaw = P.yaw; let n = 0;
  for (const p of PEDS) if (p.down <= 0 && inArc7(P.x, P.z, yaw, p.x, p.z, 11, 0.6)) { freezePed7(p, 3.2, 'daze'); n++; }
  for (const c of HR.cops) if (inArc7(P.x, P.z, yaw, c.x, c.z, 16, 0.6)) { c.vx *= 0.1; c.vz *= 0.1; c.blind7 = 2.5; HR.v = Math.max(0, HR.v - 12); n++; if (Math.random() < 0.6) say('todd', pick(['I CAN\'T SEE. Is that allowed?', 'My eyes! My cruiser eyes!', 'He is going to be so mad at me.']), 1.8); }
  const fl = $('flash7'); fl.style.transition = 'none'; fl.style.opacity = 0.85; requestAnimationFrame(() => { fl.style.transition = 'opacity .5s'; fl.style.opacity = 0; });
  puff7(P.x + Math.sin(yaw) * 2, 2, P.z + Math.cos(yaw) * 2, 0xffffff, 10, 6, 0.35, 0.4, 0);
  word7(P.x, 3.4, P.z, n ? 'SELFIE FLASH!' : 'BLURRY.', '#9ff8ff', 3.6); tone(1800, 0.06, 'square', 0.06); noise(0.1, 0.15, 6000);
  if (n >= 3) { S.selfies7 = (S.selfies7 || 0) + 1; if (S.selfies7 === 1) toast('GROUP SELFIE! +$15', 1.4), addCoins(15); }
}
function throw7(k, d) {
  const tgt = aim7(26); const yaw = P.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
  const s = w7(); s.ammo[k] = ammoOf7(k) - 1;
  let m; if (k === 'zucchini') { m = new THREE.Mesh(geoSph, M(0x3a8a30)); m.scale.set(0.3, 0.75, 0.3); } else if (k === 'slushie') { m = new THREE.Group(); cyl(0.2, 0.45, 0x3080ff, 0, 0, 0, m); cyl(0.22, 0.07, 0xffffff, 0, 0.24, 0, m); } else { m = new THREE.Group(); cyl(0.12, 0.3, pick([0xe03030, 0xd0d0d0, 0x30a050]), 0, 0, 0, m); }
  const sx = P.x + fx * 0.9, sz = P.z + fz * 0.9, sy = P.y + 1.6; m.position.set(sx, sy, sz); fx7Root.add(m);
  let vh = k === 'cooler' ? 26 : 17, vy = k === 'cooler' ? 2.5 : 7;
  if (tgt && k !== 'cooler') { const dd = Math.hypot(tgt[0] - sx, tgt[1] - sz); const tt = Math.max(0.35, dd / vh); vy = (0.3 + 22 * tt * tt / 2 - (sy - 0.3)) / tt; vy = clamp(vy, 3, 14); }
  W7.proj.push({ k, m, x: sx, y: sy, z: sz, vx: fx * vh, vy, vz: fz * vh, t: 0, spin: rand(8, 14) });
  tone(k === 'cooler' ? 700 : 400, 0.06, 'square', 0.05); if (k === 'cooler' && Math.random() < 0.08) say('gary', '(Gary nods once.)', 1.2);
}
function burst7(pr) {
  const { k, x, z } = pr, d = WPN7[k];
  if (k === 'zucchini') {
    puff7(x, 0.8, z, 0x5ac040, 16, 8, 0.7, 0.35); puff7(x, 0.8, z, 0xf0e0a0, 8, 6, 0.5, 0.25); noise(0.4, 0.45, 600); tone(70, 0.35, 'sawtooth', 0.15); shake(0.5);
    word7(x, 2.8, z, pick(d.words), '#7dff5a', 4);
    for (const p of PEDS) if (p.down <= 0) { const dd = Math.hypot(p.x - x, p.z - z); if (dd < 5.5) hitPed7(p, (p.x - x) / (dd || 1), (p.z - z) / (dd || 1), 13, d); }
    for (const q of PROPS) if (!q.broken && q.type !== 'boulder' && dist2(q.x, q.z, x, z) < 25) smashProp(q, (q.x - x) * 2, (q.z - z) * 2, true);
    for (const o of T5.portas) if (!o.tipped && dist2(o.x, o.z, x, z) < 25) tipPorta(o, Math.sign(o.x - x) || 1, Math.sign(o.z - z));
    for (const c of allCars7()) { const dd = Math.hypot(c.x - x, c.z - z); if (dd < 6) hitCar7(c, (c.x - x) / (dd || 1), (c.z - z) / (dd || 1), 22, d); }
  } else if (k === 'slushie') {
    puff7(x, 0.6, z, 0x3080ff, 14, 6, 0.6, 0.3); puff7(x, 0.4, z, 0xffffff, 6, 4, 0.5, 0.2); noise(0.25, 0.3, 2500); tone(1200, 0.2, 'sine', 0.08);
    let n = 0; for (const p of PEDS) if (p.down <= 0 && dist2(p.x, p.z, x, z) < 12) { freezePed7(p, 4.5, 'ice'); n++; word7(p.x, 2.8, p.z, n === 1 ? pick(d.words) : 'BLUE!', '#7fc8ff'); }
    for (const c of allCars7()) if (dist2(c.x, c.z, x, z) < 16) { c.vx *= 0.15; c.vz *= 0.15; c.spin7 = 1.2; c.cruise7 = 2.5; word7(c.x, 3, c.z, HR.cops.includes(c) ? 'SPUN OUT!' : 'WET FLOOR!', '#7fc8ff'); if (HR.cops.includes(c)) { HR.v = Math.max(0, HR.v - 6); chaos(4); } }
    if (!n) word7(x, 1.8, z, 'SPLAT.', '#7fc8ff', 2.4);
  } else { // a cold one
    puff7(x, 0.8, z, 0xffffff, 5, 4, 0.35, 0.18); tone(900, 0.04, 'square', 0.05);
  }
}
function tickProj7(dt) {
  for (let i = W7.proj.length - 1; i >= 0; i--) {
    const p = W7.proj[i]; p.t += dt; p.vy -= (p.k === 'cooler' ? 14 : 22) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.m.position.set(p.x, p.y, p.z); p.m.rotation.x += p.spin * dt; p.m.rotation.z += p.spin * 0.6 * dt;
    let hit = p.y <= 0.25 || p.t > 3;
    if (!hit) for (const c of COLL) if (p.x > c.x0 && p.x < c.x1 && p.z > c.z0 && p.z < c.z1 && p.y < (c.h || 6)) { hit = true; break; }
    if (!hit) for (const q of PEDS) if (q.down <= 0 && Math.abs(q.x - p.x) < 0.9 && Math.abs(q.z - p.z) < 0.9 && p.y < 2.6) { hit = true; if (p.k === 'cooler') hitPed7(q, p.vx / 26, p.vz / 26, 8, WPN7.cooler); break; }
    if (!hit) for (const c of allCars7()) if (!c.dead5 && Math.abs(c.x - p.x) < 1.8 && Math.abs(c.z - p.z) < 1.8 && p.y < 2.4) { hit = true; if (p.k === 'cooler') hitCar7(c, p.vx / 26, p.vz / 26, 3, WPN7.cooler); break; }
    if (hit) { burst7(p); fx7Root.remove(p.m); W7.proj.splice(i, 1); }
  }
  for (let i = W7.drops.length - 1; i >= 0; i--) { const d = W7.drops[i]; d.t -= dt; if (d.t <= 0) { fx7Root.remove(d.m); W7.drops.splice(i, 1); } }
}
// ---------- hydro jet ----------
function jet7(dt, d) {
  const s = w7(); const am = ammoOf7('jet'); if (am <= 0) { if ((W7.tip -= dt) < 0) { W7.tip = 2; toast('TANK EMPTY: find a hydrant', 1.2); tone(160, 0.1, 'square', 0.05); } return false; }
  s.ammo.jet = Math.max(0, am - 22 * dt); aim7(11);
  const yaw = P.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw);
  if (Math.random() < 0.9) for (let k = 0; k < 2; k++) { const sp = rand(14, 18), sd = rand(-0.08, 0.08); puffDir7(P.x + fx * 1, 1.25, P.z + fz * 1, Math.sin(yaw + sd) * sp, rand(0.5, 2.5), Math.cos(yaw + sd) * sp); }
  for (const p of PEDS) if (p.down <= 0 && inArc7(P.x, P.z, yaw, p.x, p.z, 10, 0.3)) { p.soak7 = (p.soak7 || 0) + dt; if (p.soak7 > 0.35) { p.soak7 = 0; hitPed7(p, fx, fz, 10, d); } }
  for (const pr of PROPS) if (!pr.broken && pr.type !== 'boulder' && inArc7(P.x, P.z, yaw, pr.x, pr.z, 8, 0.25)) { pr.soak7 = (pr.soak7 || 0) + dt; if (pr.soak7 > 0.5) smashProp(pr, fx * 10, fz * 10, true); }
  for (const c of allCars7()) if (!c.dead5 && inArc7(P.x, P.z, yaw, c.x, c.z, 11, 0.3)) { c.vx = (c.vx || 0) + fx * 16 * dt; c.vz = (c.vz || 0) + fz * 16 * dt; c.soak7 = (c.soak7 || 0) + dt; if (c.soak7 > 1.2) { c.soak7 = 0; word7(c.x, 3, c.z, HR.cops.includes(c) ? 'HOSED, TODD!' : 'CAR WASH!', '#7fc8ff'); if (HR.cops.includes(c)) chaos(5); } }
  for (const w of T5.wrecks) if (inArc7(P.x, P.z, yaw, w.x, w.z, 11, 0.3) && w.wreckT > 0) { w.hose7 = (w.hose7 || 0) + dt; if (w.hose7 > 1.5 && !w.out7) { w.out7 = true; w.wreckT = Math.min(w.wreckT, 4); addCoins(5); word7(w.x, 3, w.z, 'PUT IT OUT +$5', '#7dff8a'); } }
  if (Math.random() < dt * 8) noise(0.12, 0.08, 1800);
  return true;
}
function puffDir7(x, y, z, vx, vy, vz) {
  if (W7.fx.length > 140) { const o = W7.fx.shift(); fx7Root.remove(o.m); }
  const m = new THREE.Mesh(geoSph, new THREE.MeshBasicMaterial({ color: Math.random() < 0.7 ? 0x6ec8ff : 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); m.scale.setScalar(0.22); m.position.set(x, y, z); fx7Root.add(m);
  W7.fx.push({ m, t: 0, life: 0.55, v: [vx, vy, vz], g: -12, s0: 0.22 });
}
function hydrants7(dt) {
  if (!w7().owned.includes('jet')) return;
  const am = ammoOf7('jet');
  for (const pr of PROPS) if (pr.type === 'hydrant' && !pr.broken && dist2(pr.x, pr.z, P.x, P.z) < 9) { if (am < WPN7.jet.tank - 1) { w7().ammo.jet = Math.min(WPN7.jet.tank, am + 60 * dt); if ((W7.tip -= dt) < 0) { W7.tip = 1.5; toast('💦 TANK TOPPING OFF', 0.8); } } }
  for (const g of W7.geysers) if (dist2(g.x, g.z, P.x, P.z) < 16) w7().ammo.jet = Math.min(WPN7.jet.tank, ammoOf7('jet') + 90 * dt);
}
// smashed hydrants become geysers for a while (and refill the jet)
const _sp7 = smashProp;
smashProp = function (p, vx, vz, byFoot) { const was = p.broken; _sp7(p, vx, vz, byFoot); if (!was && p.broken && p.type === 'hydrant') W7.geysers.push({ x: p.x, z: p.z, t: 20 }); };
function tickGeysers7(dt) {
  for (let i = W7.geysers.length - 1; i >= 0; i--) { const g = W7.geysers[i]; g.t -= dt; if (g.t <= 0) { W7.geysers.splice(i, 1); continue; }
    if (dist2(g.x, g.z, camera.position.x, camera.position.z) < 9000 && Math.random() < 0.7) puffDir7(g.x + rand(-0.2, 0.2), 0.6, g.z + rand(-0.2, 0.2), rand(-1.2, 1.2), rand(9, 13), rand(-1.2, 1.2));
    for (const p of PEDS) if (p.down <= 0 && dist2(p.x, p.z, g.x, g.z) < 3) bonkPed(p, rand(-3, 3), rand(-3, 3)); }
}
// ---------- the on-foot hook ----------
const _uf7 = updateFoot;
updateFoot = function (dt, t) {
  const d = curW7(), k = w7().cur; const inside = typeof IN7 !== 'undefined' && IN7.room;
  let use = inp.kickP; if (k !== 'fists') inp.kickP = false;
  _uf7(dt, t);
  syncHeld7(); W7.cd -= dt; W7.comboT -= dt; if (W7.comboT <= 0) W7.combo = 0;
  const held = keys.KeyF || mouseDown || touch.gas || padHeld7();
  if (k !== 'fists') {
    if (inside && (use || (d.kind === 'jet' && held))) { if (W7.insideWarn <= 0) { W7.insideWarn = 4; const own = IN7.room.def.keeper; say(own || LV().star, pick(['No swinging in the store, bro. House rules. I am the house.', 'Not in here. Take it outside.', 'Inside voice. Inside tools.']), 1.8); } use = false; }
    if (d.kind === 'jet') { W7.spray = held && !inside && jet7(dt, d); }
    else if (use && W7.cd <= 0) {
      if ((d.ammo) && ammoOf7(k) <= 0) { toast('OUT OF ' + d.short + ' • restock where you found it', 1.3); tone(160, 0.1, 'square', 0.05); W7.cd = 0.4; }
      else {
        W7.cd = d.cd; W7.atkT = W7.atkDur = d.kind === 'spin' ? 0.45 : d.heavy ? 0.42 : 0.28;
        if (d.kind === 'melee') { aim7(d.reach + 2.5); W7.combo = (W7.combo % (d.combo || 1)) + 1; W7.comboT = 0.9; const n = meleeHit7(d); if (k === 'plunger' && W7.combo === 3) { plungerPull7(); W7.cd = 0.7; } else if (!n && Math.random() < 0.15) word7(P.x, 3, P.z, 'WHIFF', '#cccccc', 2.4); }
        else if (d.kind === 'spin') { W7.spin = 0.45; meleeHit7(d, true); tone(380, 0.25, 'sawtooth', 0.05); }
        else if (d.kind === 'snake') snake7(d);
        else if (d.kind === 'flash') { aim7(d.reach + 2); meleeHit7(d); flash7(d); }
        else if (d.kind === 'throw' || d.kind === 'shoot') throw7(k, d);
        updWpnHud7();
      }
    }
  }
  // arm poses on top of the walk cycle
  const r = P.rig; if (!r) return;
  if (W7.spray) { r.armR.rotation.x = -1.5; r.armL.rotation.x = -1.2; }
  if (W7.atkT > 0) { W7.atkT -= dt; const f = 1 - Math.max(0, W7.atkT) / W7.atkDur;
    if (d.kind === 'throw' || d.kind === 'shoot') r.armR.rotation.x = -2.8 + f * 2.6;
    else if (d.kind === 'snake' || d.kind === 'flash') r.armR.rotation.x = -1.6;
    else { const sw = W7.combo % 2 === 0 ? -1 : 1; r.armR.rotation.x = -2.6 + f * 3.0; r.torso.rotation.y = sw * (0.5 - f) * 0.8; }
  } else if (r.torso) r.torso.rotation.y *= 0.8;
  if (W7.spin > 0) { W7.spin -= dt; r.root.rotation.y = P.yaw + (1 - W7.spin / 0.45) * Math.PI * 2; r.armR.rotation.x = -1.6; r.armR.rotation.z = 0.6; } else if (r.armR.rotation.z) r.armR.rotation.z = 0;
};
let padX7 = false;
function padHeld7() { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected); padX7 = !!(gp && gp.buttons[2] && gp.buttons[2].pressed); return padX7; }
// skillet deflects slaps that land during a swing
const _pm7 = pedMood;
pedMood = function (p, sp, dt) { if (p.mood5 === 'fight' && w7().cur === 'skillet' && W7.atkT > 0 && dist2(p.x, p.z, P.x, P.z) < 4) { p.slapCd = 1.4; hitPed7(p, Math.sin(P.yaw), Math.cos(P.yaw), 14, WPN7.skillet); word7(P.x, 3.2, P.z, 'DEFLECTED!', '#ffffff'); return sp; } return _pm7(p, sp, dt); };
// slushie'd and blinded cars: hold them still for a moment
const _ut7 = updateTraffic;
updateTraffic = function (dt) {
  const hold = []; for (const c of allCars7()) { if (c.cruise7 > 0 || c.blind7 > 0) { c.cruise7 = (c.cruise7 || 0) - dt; c.blind7 = (c.blind7 || 0) - dt; hold.push([c, c.x, c.z]); } }
  _ut7(dt);
  for (const [c, x, z] of hold) { c.x = lerp(c.x, x, 0.85); c.z = lerp(c.z, z, 0.85); c.vx *= 0.5; c.vz *= 0.5; if (c.spin7 > 0) { c.spin7 -= dt; c.yaw += dt * 9; } if (c.mesh) syncCarMesh(c); }
};
// ---------- HUD ----------
(function () {
  const st = document.createElement('style');
  st.textContent = '#wpn7{position:absolute;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;padding:6px 12px 6px 8px}#wpn7 .ic{font-size:30px;line-height:1;width:40px;height:40px;display:flex;align-items:center;justify-content:center;background:rgba(255,216,102,.18);border-radius:10px}#wpn7 .nm{font-weight:900;font-size:13px;letter-spacing:1px;color:#ffd866}#wpn7 .am{font-size:12px;opacity:.9}#wpn7 .hint{font-size:10px;opacity:.6}#wpn7 .bar{height:6px;width:110px;background:rgba(255,255,255,.15);border-radius:4px;overflow:hidden;margin-top:3px}#wpn7 .bar i{display:block;height:100%;background:linear-gradient(90deg,#30a0e0,#9fe0ff)}' +
    'body.phone #wpn7{right:auto;left:12px;bottom:auto;top:calc(214px + env(safe-area-inset-top));padding:4px 8px 4px 4px;gap:6px}body.phone #wpn7 .ic{font-size:20px;width:28px;height:28px}body.phone #wpn7 .nm{font-size:11px}body.phone #wpn7 .hint{display:none}body.phone #wpn7 .bar{width:80px}' +
    '@media (orientation:landscape){body.phone #wpn7{top:calc(132px + env(safe-area-inset-top))}}' +
    '#bWpn{right:calc(112px + env(safe-area-inset-right));bottom:calc(178px + env(safe-area-inset-bottom));width:56px;height:56px;font-size:24px;flex-direction:column;background:rgba(60,40,90,.7)}#bWpn small{font-size:9px;margin-top:1px}' +
    '#flash7{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:15}';
  document.head.appendChild(st);
  const w = document.createElement('div'); w.id = 'wpn7'; w.className = 'pill'; w.innerHTML = '<div class="ic"></div><div><div class="nm"></div><div class="am"></div><div class="bar hide"><i></i></div><div class="hint"></div></div>'; $('hud').appendChild(w);
  const f = document.createElement('div'); f.id = 'flash7'; document.body.appendChild(f);
  const b = document.createElement('div'); b.id = 'bWpn'; b.className = 'tb'; b.innerHTML = '🦶<small>TOOLS</small>'; $('touch').appendChild(b);
  const tap = e => { if (e) e.preventDefault(); audioInit(); if (mode === 'play' && P.onFoot) cycleW7(1); };
  b.addEventListener('touchstart', tap, { passive: false }); b.addEventListener('mousedown', tap);
})();
function updWpnHud7() {
  const s = w7(), d = WPN7[s.cur], el = $('wpn7'); if (!el || !el.querySelector) return;
  const ic = el.querySelector('.ic'), nm = el.querySelector('.nm'), am = el.querySelector('.am'), bar = el.querySelector('.bar'), hint = el.querySelector('.hint');
  if (ic) ic.textContent = d.icon; if (nm) nm.textContent = d.name;
  const a = ammoOf7(s.cur);
  if (am) am.textContent = d.kind === 'jet' ? 'TANK ' + Math.round(a) + '%' : d.ammo ? a + ' / ' + d.ammo : (s.owned.length > 1 ? s.owned.length - 1 + ' tools found' : 'Find tools inside shops');
  if (bar) { bar.classList.toggle('hide', d.kind !== 'jet'); const i = bar.querySelector && bar.querySelector('i'); if (i) i.style.width = a + '%'; }
  if (hint) hint.textContent = 'Q / 1-0 switch • F / click ' + d.verb.toLowerCase();
  const b = $('bWpn'); if (b) b.innerHTML = d.icon + '<small>' + (d.ammo ? a : d.kind === 'jet' ? Math.round(a) + '%' : d.short) + '</small>';
}
window.addEventListener('keydown', e => {
  if (mode !== 'play' || !P.onFoot || e.repeat) return;
  if (e.code === 'KeyQ') cycleW7(e.shiftKey ? -1 : 1);
  const m = /^Digit(\d)$/.exec(e.code); if (m) { const i = (+m[1] + 9) % 10; const s = w7(); const k = WPN7_ORDER[i]; if (k && s.owned.includes(k)) cycleW7(0, k); else if (k) toast(WPN7[k].icon + ' not found yet', 0.8); }
});
window.addEventListener('wheel', e => { if (mode === 'play' && P.onFoot) cycleW7(e.deltaY > 0 ? 1 : -1); }, { passive: true });
setInterval(() => { const gp = navigator.getGamepads && [...navigator.getGamepads()].find(p => p && p.connected); if (!gp) return; const lb = gp.buttons[4] && gp.buttons[4].pressed; if (lb && !W7.padLB && mode === 'play' && P.onFoot) cycleW7(1); W7.padLB = lb; }, 30);
// ---------- pickups: tools sit where their owners keep them ----------
function addPickup7(k, x, z, y = 0, inRoom) {
  const g = new THREE.Group(); g.position.set(x, y, z); fx7Root.add(g);
  const crate = box(1.1, 0.5, 0.8, 0x7a5030, 0, 0.25, 0, g); box(1.14, 0.08, 0.84, 0xffd23a, 0, 0.5, 0, g);
  const lbl = signMesh(['ODD JOBS', 'TOOL'], 0.9, 0.36, { bg: '#ffd23a', fg: '#222' }); lbl.position.set(0, 0.25, 0.41); g.add(lbl);
  const spin = new THREE.Group(); spin.position.y = 1.5; g.add(spin); const wm = wMesh7(k); if (wm) { wm.position.y = 0.5; spin.add(wm); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.05, 24), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; g.add(ring);
  const tag = labelSprite(WPN7[k].icon + ' ' + WPN7[k].short, '#ffd23a', 3); tag.position.y = 3.1; tag.userData.lbl7 = 'pickup'; g.add(tag);
  addOutlines(g, true);
  const pk = { k, x, z, y, g, spin, ring, cool: 0, inRoom }; W7.pickups.push(pk); return pk;
}
function tickPickups7(dt) {
  const px = P.x, pz = P.z;
  for (const pk of W7.pickups) {
    pk.spin.rotation.y += dt * 1.8; pk.spin.position.y = 1.5 + Math.sin(T * 2 + pk.x) * 0.15; pk.ring.material.opacity = 0.35 + Math.sin(T * 4) * 0.2;
    pk.cool -= dt; const own = w7().owned.includes(pk.k); const d = WPN7[pk.k]; const full = !d.ammo && d.kind !== 'jet' ? own : ammoOf7(pk.k) >= (d.ammo || d.tank) && own;
    pk.spin.visible = !(own && full); pk.ring.visible = !(own && full);
    if (P.onFoot && mode === 'play' && pk.cool <= 0 && !(own && full) && dist2(px, pz, pk.x, pk.z) < 2.6 && Math.abs(P.y - pk.y) < 2) { pk.cool = 2; giveW7(pk.k); puff7(pk.x, pk.y + 1.4, pk.z, 0xffd23a, 10, 4, 0.5, 0.2); }
  }
}
function buildPickups7() {
  // June's stand is open air: the skillet and the county zucchini wait on her crates
  const f = LANDMARKS.farm; if (f) { const a = c5Free([f.door.x + 4, f.door.z + 3], 1.2), b = c5Free([f.door.x - 4, f.door.z + 3], 1.2); addPickup7('skillet', a[0], a[1]); addPickup7('zucchini', b[0], b[1]); }
}
// ---------- per-frame ----------
const _uhr7w = updateHR;
updateHR = function (dt) {
  _uhr7w(dt);
  if (!W7.built) { W7.built = true; buildPickups7(); updWpnHud7(); }
  W7.insideWarn -= dt; tickFx7(dt); tickProj7(dt); tickGeysers7(dt); tickPickups7(dt); hydrants7(dt);
  const el = $('wpn7'); if (el) el.classList.toggle('hide', !P.onFoot); const bw = $('bWpn'); if (bw) bw.classList.toggle('hide', !P.onFoot);
  if (!P.onFoot) { W7.spray = false; syncHeld7(); }
  if (W7.spray || ((W7.hudT = (W7.hudT || 0) - dt) < 0)) { W7.hudT = 0.5; updWpnHud7(); }
  if (IS_TOUCH && P.onFoot) { const g = $('bGas'); const v = curW7().verb; if (g && g.textContent !== v) g.textContent = v; }
};
