// ---------------------------------------------------------------- the signal lamp
// What she has instead of a gun. The six ships talked to each other all the way across with tight beams of light, and the lamps that did it are
// voyage-made and still work. Noor's family kept them. She's taken the limiter out of one and strapped it to Tender's left forearm.
//   Where: on Harbor, with nothing behind a man but a planet. Never inside a hull: that's the Cordon's rule, and it's a good one (17, the Ox).
//   Harbor's air is thick and wet: the beam shows, and the further it goes the less of it arrives. A storm eats a third of the reach.
//   Tap: a pulse. It hurts, and now and then it stops him for a step. Hold: the beam draws in to a point, and then it goes through things: guards, balance, a
//   grip on a gun. No magazine, only heat: too much and it shuts itself down till it's cool, and she's back to her hands.
const LAMPT = { range: 15, near: 6, far: .5, tap: 13, beam: 36, ready: .62, raise: .1, hTap: .2, hBeam: .42, hHold: .22, cool: .17, wait: .5, slow: .5, stun: 1.6, cone: .75 }; window.LAMPT = LAMPT;
const LAMP = window.LAMP = { heat: 0, hot: false, held: false, t: null, at: 0, stunT: -9, said: {}, marks: [], have: () => PR || KL || HB && !CO && (FF || !!SAVE.lamp), on: () => player.state === 'lamp' };
const LAMP_C = 0xb8ffd8, _l0 = new THREE.Vector3(), _l1 = new THREE.Vector3(), _l2 = new THREE.Vector3(), _lq = new THREE.Quaternion(), _lup = new THREE.Vector3(0, 1, 0);
function lampSfx(n, v, fall) { if (!(REC.on && REC.sfx(n, v))) fall(); }
// the thing itself: a brass-ended box the length of her forearm, two straps, a hood, and the glass
function lampBuild() { const f = player.h && player.h.parts && player.h.parts.lFore; if (!f || LAMP.g) return; const g = LAMP.g = new THREE.Group(), iron = mat(null, 0x3c4448, .55, .6), brass = mat(null, 0xb8894a, .35, .8), strap = mat(null, 0x2a2420, .9, 0), add = (geo, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  add(boxGeo(.074, .17, .056, 1), iron, 0, 0, 0); add(boxGeo(.05, .1, .016, 1), brass, 0, .02, .034); for (let i = 0; i < 4; i++) add(boxGeo(.08, .008, .05, 1), brass, 0, .062 - i * .02, .012); // cooling fins
  add(new THREE.CylinderGeometry(.034, .03, .05, 14), brass, 0, -.106, .002); add(new THREE.CylinderGeometry(.041, .037, .022, 14, 1, true), iron, 0, -.139, .002); LAMP.glass = new THREE.MeshBasicMaterial({ color: LAMP_C, fog: false }); add(new THREE.CylinderGeometry(.029, .029, .006, 14), LAMP.glass, 0, -.133, .002);
  for (const y of [-.05, .055]) add(boxGeo(.112, .02, .118, 1), strap, 0, y, -.045); g.position.set(0, -.13, .088); f.add(g); LAMP.fins = iron; }
function lampLens(o) { const g = LAMP.g; if (g && g.parent) { g.updateWorldMatrix(true, false); return o.set(0, -.15, .002).applyMatrix4(g.matrixWorld); } return o.set(player.x + Math.sin(player.yaw) * .6, 1.35, player.z + Math.cos(player.yaw) * .6); }
const lampReach = () => LAMPT.range * (SAVE.lens ? 1.4 : 1) * (HB && WXF && WXF.state === 'here' ? .68 : 1), lampY = e => e.y + (e.down ? .4 : 1.15 * (e.T.scale || 1));
const lampTall = (x, z) => !inWalk(x, z, 0) && !blockers.some(b => b.on !== false && b.y1 && b.y1 < 1.25 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); // low cover doesn't stop it
function lampClear(x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) if (lampTall(lerp(x0, x1, i / n), lerp(z0, z1, i / n))) return i / n; return 1; }
// who it's for: the stick says, or else whoever's nearest the middle of the picture
function lampPick(p) { const aim = (p.wishM || 0) > .3, a0 = aim ? Math.atan2(p.wishX, p.wishZ) : viewYaw() + Math.PI, R = lampReach(); let b = null, bs = 1e9;
  for (const e of enemies) { if (!e.alive || e.fled || e.yield) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d > R || d < .3) continue; const off = Math.abs(angDiff(a0, Math.atan2(dx, dz))); if (off > (aim ? LAMPT.cone : 1.15) && !(d < 5 && !aim && off < 2)) continue; if (lampClear(p.x, p.z, e.x, e.z) < 1) continue;
    const s = off * (aim ? 9 : 6) + d * .35 - (e === LAMP.t ? 1.6 : 0) - (!aim && e === p.face ? 1.5 : 0); if (s < bs) { bs = s; b = e; } } return b; }
// ---- light you can see: a core and a halo, gone in a tenth of a second; the same two, faint, while she's drawing it in
function lampLine(k, w) { let o = LAMP[k]; if (!o) { const m = (r, c, a) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 7, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.7), transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true })); q.frustumCulled = false; q.renderOrder = 13; q.userData.soft = true; q.visible = false; scene.add(q); return q; }; o = LAMP[k] = { core: m(.016, 0xf4fff8, 0), halo: m(.052, LAMP_C, 0) }; }
  _lq.setFromUnitVectors(_lup, _l2.subVectors(_l1, _l0).normalize()); const L = _l0.distanceTo(_l1); for (const [q, r] of [[o.core, w], [o.halo, w]]) { q.position.copy(_l0); q.quaternion.copy(_lq); q.scale.set(r, L, r); q.visible = true; } return o; }
function lampFx(dt) { const s = LAMP.shot; if (s && s.t > 0) { s.t -= dt; const k = Math.max(0, s.t / s.d); s.core.material.opacity = k; s.halo.material.opacity = .42 * k; s.halo.scale.x = s.halo.scale.z = s.w * (1.7 - .7 * k); if (s.t <= 0) s.core.visible = s.halo.visible = false; }
  if (LAMP.line && !LAMP.on()) LAMP.line.core.visible = LAMP.line.halo.visible = false; if (LAMP.dot && !(LAMP.on() && LAMP.t)) LAMP.dot.visible = false; }
function lampFire(p, full) { const e0 = LAMP.t && LAMP.t.alive ? LAMP.t : null, R = lampReach(); lampLens(_l0); let dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), y1 = 1.2;
  if (e0) { dx = e0.x - _l0.x; dz = e0.z - _l0.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; y1 = lampY(e0); }
  // the first one in the way of it gets it, whoever she was looking at
  let hit = null, hd = R; for (const e of enemies) { if (!e.alive || e.fled) continue; const ex = e.x - _l0.x, ez = e.z - _l0.z, al = ex * dx + ez * dz, w = Math.abs(ex * dz - ez * dx); if (al > -.2 && al < hd && w < .36 * (e.T.scale || 1)) { hd = Math.max(.1, al); hit = e; } }
  const wall = lampClear(_l0.x, _l0.z, _l0.x + dx * hd, _l0.z + dz * hd); if (wall < 1) { hd *= wall; hit = null; } if (hit) y1 = lampY(hit); else if (e0) y1 = lerp(_l0.y, y1, Math.min(1.5, hd / Math.max(.5, Math.hypot(e0.x - _l0.x, e0.z - _l0.z)))); _l1.set(_l0.x + dx * hd, Math.max(.05, y1), _l0.z + dz * hd);
  const s = lampLine('shot', full ? 2.1 : 1); s.w = full ? 2.1 : 1; s.d = full ? .24 : .13; s.t = s.d; for (let i = 0, n = COARSE ? 2 : full ? 6 : 3; i < n; i++) { const u = (i + rnd(.1, .9)) / n; puff(lerp(_l0.x, _l1.x, u), lerp(_l0.y, _l1.y, u), lerp(_l0.z, _l1.z, u), 0xa8d8b8, 1, full ? .26 : .15, .4, .25, true); } // the air it went through
  burst(_l0.x, _l0.y, _l0.z, full ? .5 : .25, LAMP_C); lampSfx(full ? 'lp-beam' : 'lp-tap', full ? 1 : .8, () => { tone(full ? 2100 : 2600, full ? .3 : .12, 'sine', .07, full ? -1500 : -900); noise(full ? .3 : .08, .08, 5200, 'highpass'); });
  if (hit) { const nr = LAMPT.near * (SAVE.lens ? 1.6 : 1), k = hd < nr ? 1 : lerp(1, LAMPT.far, clamp((hd - nr) / (R - nr), 0, 1)); LAMP.hits = (LAMP.hits || 0) + 1; burst(_l1.x, _l1.y, _l1.z, full ? .9 : .45, LAMP_C); spark(_l1.x, _l1.y, _l1.z, 0xe8ffe0, full ? 12 : 5, full ? 5 : 3); if (full) { smoke(_l1.x, _l1.y, _l1.z, COARSE ? 1 : 2, .4, .7, 1); shake(.12); }
    const was = hit.alive; damageEnemy(hit, Math.round((full ? LAMPT.beam : LAMPT.tap) * k), dx * (full ? 3.4 : .8), dz * (full ? 3.4 : .8), full ? .5 : 0, full ? 'beam' : 'lamp'); if (full && hit.T.noFlinch && hit.alive && G.t - (hit.cooked ?? -99) > 7) { hit.cooked = G.t; machVent(hit, 1.4); }
    if (was && !hit.alive && !SAVE.lampSaid && !FF && !captionsBusy()) { SAVE.lampSaid = 1; say('Six ships said good night to each other with this, every night, for two hundred years. And then there\'s me.'); } }
  else if (wall < 1) { spark(_l1.x, _l1.y, _l1.z, 0xe8ffe0, full ? 8 : 4, 3); puff(_l1.x, _l1.y, _l1.z, 0xdfe6e0, 1, .4, .8, .6); }
  p.state = 'lampshot'; p.st = 0; p.dur = full ? .36 : .2; LAMP.at = G.t; LAMP.full = full; LAMP.n = (LAMP.n || 0) + 1; lampHeat((full ? LAMPT.hBeam : LAMPT.hTap) * (SAVE.sink ? .78 : 1));
  if (!LAMP.said.first && !FF && !captionsBusy() && Math.random() < .4) { LAMP.said.first = 1; say('No kick. I keep bracing for one. Light doesn\'t push back.'); } }
function lampCool(dt, p) { const L = LAMP; if (G.t - L.at > LAMPT.wait && !L.on()) { L.heat = Math.max(0, L.heat - LAMPT.cool * (SAVE.sink ? 1.5 : 1) * dt); if (L.hot && L.heat <= 0) { L.hot = false; tone(1320, .08, 'sine', .05); tone(1760, .12, 'sine', .04); } }
  if (L.glass) { L.glass.color.setHex(L.hot ? 0xff5a2a : LAMP_C).multiplyScalar(L.on() ? 1 + 1.4 * Math.min(1, p.st / LAMPT.ready) : L.hot ? .5 + .4 * Math.sin(G.t * 9) : .55); L.fins.emissive.setHex(0xff3a10); L.fins.emissiveIntensity = Math.max(0, L.heat - .35) * 1.1; } }
function lampHeat(h) { LAMP.heat += h; if (LAMP.heat < 1 || LAMP.hot) return; LAMP.heat = 1; LAMP.hot = true; lampSfx('lp-hot', .9, () => { noise(1.1, .1, 3000, 'highpass'); tone(420, .5, 'triangle', .06, -240); }); lampLens(_l1); smoke(_l1.x, _l1.y + .1, _l1.z, COARSE ? 2 : 4, .4, 1.1, 1.4); if (!SAVE.tLampHot) { SAVE.tLampHot = 1; hint('Too hot · it\'s shut itself down till it cools', 3.5); } else if (!LAMP.said.hot && !captionsBusy()) { LAMP.said.hot = 1; say('And now it\'s a very warm bracelet.'); } }
// stops him in his tracks now and then, not every time: a tap from fifteen metres isn't a fight
const lampStuns = e => { if (G.t - (e.lampT ?? -9) < LAMPT.stun) return false; e.lampT = G.t; return true; };
// one step a frame, from updatePlayer, before she decides which way to face. Returns whoever it's pointed at, so she squares up to them
function lampTick(p, dt, busy, m) { const L = LAMP, want = pressed.has('lamp'); lampFx(dt);
  if (!L.have()) { lampHandOver(dt); if (want && !L.no && SAVE.lamp && G.input) { L.no = 1; hint('Not in here · nobody fires inside a hull', 2.5); } const worn = TG && SAVE.lamp; if (worn && !L.g) lampBuild(); if (L.g) L.g.visible = !!worn; return null; }
  if (!SAVE.tLamp && G.input && G.phase === 'play' && (L.tt = (L.tt || 0) + dt) > (FF ? 14 : 7)) { if (!FF) { SAVE.tLamp = 1; saveGame(); } L.tt = -1e9; hint(`${KEY.lamp}: the signal lamp · tap for a pulse, or hold till it narrows and let go`, 6); }
  if (!L.g) lampBuild(); if (L.g) L.g.visible = true;
  lampCool(dt, p);
  if (want && G.input && G.phase === 'play') { if (L.hot) { tone(240, .05, 'square', .04); if (!L.on()) L.wantT = -9; } else L.wantT = G.t; }
  if (G.t - (L.wantT ?? -9) < BUF_T && !busy && !L.on() && !L.hot && p.state !== 'down' && G.input && !p.vault && !G.zeroG) { L.wantT = -9; p.state = 'lamp'; p.st = 0; p.buffer = false; p.string = null; L.rd = 0; L.t = null; p.sprintT = 0; }
  if (!L.on()) return p.state === 'lampshot' && L.t && L.t.alive ? L.t : null;
  L.t = lampPick(p); const ready = p.st >= LAMPT.ready; if (!L.t && m < .3) { const to = viewYaw() + Math.PI; p.yaw += angDiff(p.yaw, to) * (1 - Math.exp(-12 * dt)); }
  // the line she's drawing in: wide and faint, then a thread, and a point of light on whoever's at the end of it
  if (p.st > .14) { const k = clamp(p.st / LAMPT.ready, 0, 1), R = lampReach(); lampLens(_l0); if (L.t) _l1.set(L.t.x, lampY(L.t), L.t.z); else { const w = lampClear(_l0.x, _l0.z, _l0.x + Math.sin(p.yaw) * R, _l0.z + Math.cos(p.yaw) * R); _l1.set(_l0.x + Math.sin(p.yaw) * R * w, 1.15, _l0.z + Math.cos(p.yaw) * R * w); }
    const o = lampLine('line', lerp(.62, .3, k)); o.core.material.opacity = .1 + .5 * k; o.halo.material.opacity = .05 + .1 * k + (ready ? .06 * Math.sin(G.t * 40) : 0); if (L.t) { if (!L.dot) { L.dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: LAMP_C, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false })); L.dot.renderOrder = 15; scene.add(L.dot); } L.dot.visible = true; L.dot.position.copy(_l1); L.dot.scale.setScalar(lerp(.7, .24, k) * (ready ? 1 + .25 * Math.sin(G.t * 30) : 1)); L.dot.material.opacity = .35 + .6 * k; } }
  if (p.st > .16 && !L.rd) { L.rd = 1; lampSfx('lp-draw', .6, () => tone(500, .5, 'sine', .035, 1400)); } if (ready && L.rd < 2) { L.rd = 2; tone(1980, .07, 'sine', .06); padRumbleSafe(40); }
  if (ready) { L.heat += LAMPT.hHold * dt; if (L.heat >= 1) { lampFire(p, true); L.held = false; return L.t; } }
  if (!L.held && p.st >= LAMPT.raise && (!L.t || Math.abs(angDiff(p.yaw, Math.atan2(L.t.x - p.x, L.t.z - p.z))) < .5 || p.st > .3)) lampFire(p, ready);
  return L.t; }
const padRumbleSafe = ms => { try { padRumble(ms, .3); } catch (e) { } };
// Noor gives it to her aboard, after the first drop (28). If she went straight back down without stopping to talk, it's in the skiff
function lampHandOver(dt) { const L = LAMP; if (!HB || CO || FF || SAVE.lamp || !(SAVE.drops || {}).harbor || G.phase !== 'play' || !G.input || captionsBusy() || G.enc) return; if ((L.late = (L.late || 0) + dt) < 4) return; SAVE.lamp = 1; saveGame(); lampSfx('lp-strap', .8, () => SFX.ui());
  say(L_LAMP('There\'s a box under your seat with a strap on it. Left arm. You didn\'t stop long enough for me to be rude about it.'), L_LAMP('It\'s a ship\'s signal. Point it at whoever\'s shouting. Never inside anything with air in it.')); }
const L_LAMP = t => ({ who: 'NOOR~', text: t });
// ---- how she holds it: left arm out along the line, the other hand under the wrist, and her cheek down behind it
Object.assign(TREACT, {
  lamp: (p, k) => { const b = Math.sin(G.t * 2.1) * .012; p.hips[1] = -.5; p.spine = [.16, -.12, -.03]; p.head = [.2, .56, .1]; p.lArm = [-1.62 + b, 0, .52]; p.lFore[0] = -.12; p.lClav[2] = .12; p.rArm = [-1.12 + b, 0, .42]; p.rFore[0] = -1.12; p.lKnee[0] = .36; p.rKnee[0] = .42; p.crouch = .1; },
  lampshot: (p, k) => { TREACT.lamp(p, k); const e = (1 - k) * (LAMP.full ? 1 : .45); p.lArm[0] -= .07 * e; p.lFore[0] -= .1 * e; p.head[0] += .05 * e; } });
// ---- the gauge, under the filter: heat, and what it's doing
let _lhud = null; function lampHud() { const h = LAMP.have() && G.phase === 'play', el = $('lamp'), b = $('bL'); if (h !== _lhud) { _lhud = h; el.style.display = h ? 'block' : 'none'; b.hidden = !h; document.documentElement.classList.toggle('haslamp', h); } if (!h) return;
  const w = Math.round(clamp(LAMP.heat, 0, 1) * 100), k = w + (LAMP.hot ? 'h' : '') + (LAMP.on() ? player.st >= LAMPT.ready ? 'r' : 'a' : ''); if (k === LAMP.hk) return; LAMP.hk = k; $('lampbar').style.width = w + '%'; el.classList.toggle('hot', LAMP.hot); b.classList.toggle('hot', LAMP.hot); b.classList.toggle('ready', LAMP.on() && player.st >= LAMPT.ready); b.style.setProperty('--ch', w + '%'); b.lastElementChild.textContent = LAMP.hot ? 'HOT' : LAMP.on() && player.st >= LAMPT.ready ? 'LET GO' : 'LAMP'; }

// ---- outside, with nothing to stand on (37c calls it): she points it where she's looking, over her head or under her feet. There's nothing out there for the
// light to get lost in, so it's as strong at the far end as it is at the glass. LAMP.marks: things to burn that aren't people, { x, y, z, r, on, hit(dmg, full) }
const LAMPZ = { range: 46, cone: .26, wide: .4 }, _lc = new THREE.Vector3(), _lf = new THREE.Vector3(), _lt = new THREE.Vector3(), _ld = new THREE.Vector3(); LAMP.dir = _ld;
const lampMid = (o, v) => o.hit ? v.set(o.x, o.y, o.z) : v.set(o.x, (o.y || 0) + (o.T.scale || 1), o.z);
function lampPickZ() { ZG.pos(_lc); _lf.set(0, 0, -1).applyQuaternion(ZG.look); let b = null, bs = 1e9; const cone = COARSE ? LAMPZ.wide : LAMPZ.cone;
  for (const o of [...enemies, ...LAMP.marks]) { if (o.hit ? !o.on : !o.alive || o.fled || o.yield || o.riding) continue; lampMid(o, _lt); const d = _lt.distanceTo(_lc); if (d > LAMPZ.range || d < .3) continue; const off = _lf.angleTo(_l2.subVectors(_lt, _lc)), w = cone + Math.min(.5, (o.r || 1) / d); if (off > w) continue; const s = off * 9 + d * .05 - (o === LAMP.t ? .5 : 0); if (s >= bs) continue;
    if (ZG.clear(_lc, _lt, .06, .5) < 1 - ((o.thru || o.r || .6) + .3) / d) continue; bs = s; b = o; } return b; }
function lampFireZ(p, full) { const t = LAMP.t; lampLens(_l0); if (t) lampMid(t, _l1); else { _l1.copy(_lc).addScaledVector(_lf, LAMPZ.range); const k = ZG.clear(_lc, _l1, .05, .5); _l1.lerpVectors(_l0, _l1, k); }
  const s = lampLine('shot', full ? 2.1 : 1.1); s.w = full ? 2.1 : 1.1; s.d = full ? .26 : .14; s.t = s.d; burst(_l0.x, _l0.y, _l0.z, full ? .5 : .25, LAMP_C); lampSfx(full ? 'lp-beam' : 'lp-tap', full ? 1 : .8, () => { tone(full ? 2100 : 2600, full ? .3 : .12, 'sine', .07, full ? -1500 : -900); noise(full ? .3 : .08, .08, 5200, 'highpass'); });
  burst(_l1.x, _l1.y, _l1.z, full ? .9 : .45, LAMP_C); spark(_l1.x, _l1.y, _l1.z, 0xe8ffe0, full ? 14 : 5, full ? 5 : 3);
  if (t) { LAMP.hits = (LAMP.hits || 0) + 1; const dmg = full ? LAMPT.beam : LAMPT.tap; if (full) shake(.12); if (t.hit) t.hit(dmg, full); else { ZG.hit(t, dmg, _l2.subVectors(_l1, _l0).normalize().clone(), full ? 5 : 1, full ? 'beam' : 'lamp', full ? 4 : .6); if (full && t.alive && !t.T.poise) t.thrown = true; } }
  p.state = 'lampshot'; p.st = 0; p.dur = full ? .34 : .2; LAMP.at = G.t; LAMP.full = full; LAMP.n = (LAMP.n || 0) + 1; lampHeat((full ? LAMPT.hBeam : LAMPT.hTap) * (SAVE.sink ? .78 : 1)); }
function lampZero(p, dt, busy) { const L = LAMP; if (!L.have()) return; if (!L.g) lampBuild(); if (L.g) L.g.visible = true; lampFx(dt); lampCool(dt, p); if (p.state === 'lampshot' && p.st >= p.dur) p.state = 'idle';
  if (pressed.has('lamp')) { pressed.delete('lamp'); if (L.hot) tone(240, .05, 'square', .04); else if (G.input && G.phase === 'play') L.wantT = G.t; }
  if (G.t - (L.wantT ?? -9) < BUF_T && !busy && p.state === 'idle' && !L.hot && G.input) { L.wantT = -9; p.state = 'lamp'; p.st = 0; p.buffer = false; L.rd = 0; }
  if (p.state !== 'lampshot') L.t = lampPickZ(); else ZG.pos(_lc);
  // a ring of light on whatever it would hit, so she's never guessing
  if (!L.dot) { L.dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: LAMP_C, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false })); L.dot.renderOrder = 15; scene.add(L.dot); }
  const on = L.on(), ready = p.st >= LAMPT.ready, k = on ? clamp(p.st / LAMPT.ready, 0, 1) : 0; if (L.t) lampMid(L.t, _lt); else _lt.copy(_lc).addScaledVector(_lf, LAMPZ.range); if (on || p.state !== 'lampshot') _ld.subVectors(_lt, _lc).normalize();
  L.dot.visible = !!L.t && G.phase === 'play' && !G.cut; if (L.t) { const d = _lt.distanceTo(_lc); L.dot.position.copy(_lt); L.dot.scale.setScalar(lerp(.9, .3, k) * Math.max(1, d * .055) * (on && ready ? 1 + .25 * Math.sin(G.t * 30) : 1)); L.dot.material.opacity = on ? .4 + .6 * k : .34; }
  if (!on) { if (L.line) L.line.core.visible = L.line.halo.visible = false; return; }
  if (p.st > .14) { lampLens(_l0); _l1.copy(_lt); if (!L.t) _l1.lerpVectors(_l0, _lt, ZG.clear(_lc, _lt, .05, .6)); const o = lampLine('line', lerp(.7, .34, k)); o.core.material.opacity = .12 + .5 * k; o.halo.material.opacity = .06 + .12 * k + (ready ? .06 * Math.sin(G.t * 40) : 0); }
  if (p.st > .16 && !L.rd) { L.rd = 1; lampSfx('lp-draw', .6, () => tone(500, .5, 'sine', .035, 1400)); } if (ready && L.rd < 2) { L.rd = 2; tone(1980, .07, 'sine', .06); padRumbleSafe(40); }
  if (ready) { L.heat += LAMPT.hHold * dt; if (L.heat >= 1) { lampFireZ(p, true); L.held = false; return; } }
  if (!L.held && p.st >= LAMPT.raise) lampFireZ(p, ready); }
