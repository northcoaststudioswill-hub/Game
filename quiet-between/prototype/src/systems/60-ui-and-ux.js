// ================================================================ UI and UX
// Pause and settings, phone controls, tug panels, tutorial, objective marker, damage direction, warnings.
const SET_DEF = { vol: .9, music: 1, voice: 1, sens: 1, cap: 'm', lefty: false, buzz: true, refl: true, tips: true, capSpeed: 'n', capBox: false, capColor: true, font: 'game' };
const SET = { ...SET_DEF };
try { Object.assign(SET, JSON.parse(localStorage.getItem('qb-settings') || '{}')); } catch (e) { }
function saveSet() { try { localStorage.setItem('qb-settings', JSON.stringify(SET)); } catch (e) { } applySet(); }
function applySet() {
  document.documentElement.classList.toggle('lefty', !!SET.lefty);
  document.documentElement.classList.toggle('capS', SET.cap === 's'); document.documentElement.classList.toggle('capL', SET.cap === 'l');
  // reading: a box behind captions, one colour for every speaker or their own, and an easy-read font
  document.documentElement.classList.toggle('capBox', !!SET.capBox); document.documentElement.classList.toggle('capPlain', SET.capColor === false); document.documentElement.classList.toggle('easyFont', SET.font === 'easy');
  if (AU.master) AU.master.gain.setTargetAtTime(MUTED ? 0 : SET.vol, AC.currentTime, .05);
}
const buzz = ms => { try { if (SET.buzz && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } if (SET.buzz !== false && typeof padRumble === 'function') padRumble(ms * 2, ms > 40 ? .8 : .45); };
applySet();

// ---- pause
function canPause() { return (G.phase === 'play' || G.phase === 'title') && !G.choosing && $('panel').hidden && $('dead').hidden; }
function setPaused(on) {
  if (on && !canPause()) return;
  G.paused = on; $('pause').hidden = !on; const fromTitle = G.phase === 'title';
  if (on) { $('pzh').textContent = fromTitle ? 'Settings' : 'Paused'; $('pzResume').textContent = fromTitle ? 'Back' : 'Resume'; $('pzRestart').hidden = fromTitle;
    $('pzWhere').textContent = fromTitle ? MD.label : `${MD.sub}${$('obj').textContent ? ' · ' + $('obj').textContent : ''}`; $('title').style.visibility = 'hidden'; } else $('title').style.visibility = '';
  if (on) { releaseTouch(); audioSleep(); } else audioWake();
  if (on) buildMoves();
  if (on) { $('setVol').value = SET.vol; $('setMus').value = SET.music; $('setVoice').value = SET.voice; $('setSens').value = SET.sens; $('setCap').value = SET.cap; $('setCapSpeed').value = SET.capSpeed || 'n'; $('setCapBox').checked = !!SET.capBox; $('setCapColor').checked = SET.capColor !== false; $('setFont').value = SET.font || 'game'; $('setInvert').checked = !!SET.invertY; $('setLefty').checked = SET.lefty; $('setBuzz').checked = SET.buzz; $('setRefl').checked = SET.refl !== false; $('setTips').checked = SET.tips !== false; $('setGfx').value = GFXQ; $('pzReset').textContent = 'Reset saved progress'; $('pzReset').classList.remove('danger'); }
}
$('pz').addEventListener('click', e => { e.stopPropagation(); setPaused(true); });
addEventListener('keydown', e => { if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (G.paused) setPaused(false); else if (!$('panel').hidden) closePanel(); else setPaused(true); } });
// ---- interruptions: the lock button, another app, a call, the screen turning. Out of sight, the game pauses if it can (a
// conversation or an open panel just waits, since no frames run), the sound stops, every held button lets go. The save needs nothing: it's
// written as things happen (writing it here would undo "Reset saved progress", which leaves the page the same way).
function interrupted() { if (G.phase === 'play' && !G.paused) setPaused(true); releaseTouch(); audioSleep(); }
addEventListener('visibilitychange', () => { if (document.hidden) interrupted(); else audioWake(); });
addEventListener('pagehide', interrupted); addEventListener('pageshow', () => audioWake());
addEventListener('blur', () => releaseTouch());
let landscape = innerWidth > innerHeight; addEventListener('resize', () => { const l = innerWidth > innerHeight; if (l === landscape) return; landscape = l; if (COARSE) { releaseTouch(); if (G.phase === 'play' && !G.paused) setPaused(true); } });
// the graphics chip can be taken away too, and phones do it to a page left in the background. Three.js rebuilds what it
// needs when it comes back; until then nothing is drawn, and if it never comes back there's a way to start the page again.
const GLX = { lost: false, timer: 0 };
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); GLX.lost = true; interrupted();
  let b = $('qbGl'); if (!b) { b = document.createElement('div'); b.id = 'qbGl'; b.setAttribute('role', 'status'); b.innerHTML = '<b>The picture stopped.</b><p>The phone took the graphics away for a moment. Waiting for them to come back.</p><button type="button" hidden>Reload this chapter</button>'; document.body.appendChild(b); b.querySelector('button').onclick = reloadChapter; }
  clearTimeout(GLX.timer); GLX.timer = setTimeout(() => { if (GLX.lost) b.querySelector('button').hidden = false; }, 4000); });
canvas.addEventListener('webglcontextrestored', () => { GLX.lost = false; clearTimeout(GLX.timer); const b = $('qbGl'); if (b) b.remove(); dispatchEvent(new Event('resize')); });
$('pzResume').onclick = () => setPaused(false);
if ($('pzRecord')) $('pzRecord').onclick = () => { setPaused(false); recordPanel(); };
$('pzRestart').onclick = () => { setPaused(false); if (!HB && !G.enc) { reloadChapter(); return; } restartEncounter(); };
for (const [id, key, num] of [['setVol', 'vol', 1], ['setMus', 'music', 1], ['setVoice', 'voice', 1], ['setSens', 'sens', 1]]) $(id).addEventListener('input', e => { SET[key] = parseFloat(e.target.value); saveSet(); });
$('setCap').addEventListener('change', e => { SET.cap = e.target.value; saveSet(); });
$('setCapSpeed').addEventListener('change', e => { SET.capSpeed = e.target.value; saveSet(); });
$('setCapBox').addEventListener('change', e => { SET.capBox = e.target.checked; saveSet(); });
$('setCapColor').addEventListener('change', e => { SET.capColor = e.target.checked; saveSet(); });
$('setFont').addEventListener('change', e => { SET.font = e.target.value; saveSet(); });
$('setInvert').addEventListener('change', e => { SET.invertY = e.target.checked; saveSet(); });
$('setLefty').addEventListener('change', e => { SET.lefty = e.target.checked; saveSet(); });
$('setBuzz').addEventListener('change', e => { SET.buzz = e.target.checked; saveSet(); buzz(30); });
$('setRefl').addEventListener('change', e => { SET.refl = e.target.checked; saveSet(); });
$('setTips').addEventListener('change', e => { SET.tips = e.target.checked; saveSet(); if (!SET.tips) $('tip').hidden = true; });
$('tset').addEventListener('click', e => { e.stopPropagation(); setPaused(true); });
$('pzDefaults').onclick = () => { const g = COARSE ? 'med' : 'high'; Object.assign(SET, SET_DEF); delete SET.gfx; saveSet(); if (GFXQ !== g) { $('setGfx').value = g; $('setGfx').dispatchEvent(new Event('change')); delete SET.gfx; saveSet(); } setPaused(false); setPaused(true); hint('Settings restored', 2); };
$('pzTips').onclick = () => { SAVE.tips = {}; saveGame(); SET.tips = true; saveSet(); $('setTips').checked = true; hint('Tips will show again', 2); };
$('setGfx').addEventListener('change', e => { // live: post chain on or off, shadows on high, fixture lights by tier
  const v = e.target.value; SET.gfx = GFXQ = v; saveSet(); POST.on = v !== 'low';
  if (POST.rt) { POST.rt.dispose(); POST.rt = null; } setShadows(v === 'high');
  FIXL.forEach((l, i) => { l.visible = i < (v === 'high' ? 2 : v === 'med' ? 1 : 0); });
  for (const h of HUMS) if (h.shadow) h.shadow.material.opacity = v === 'high' ? .22 : .35;
});
$('pzReset').onclick = () => { const b = $('pzReset');
  if (!b.classList.contains('danger')) { b.classList.add('danger'); b.textContent = 'Tap again to erase hours, gear, crew trust and records'; return; }
  try { localStorage.removeItem('qb-save'); } catch (e) { } G.toMenu = true; location.hash = 'tug'; location.reload(); };
$('pzChapters').innerHTML = ['coldopen', 'ox', 'berth', 'ff2', 'medals', 'midwatch', 'struck', 'meridian', 'lowmarket', 'spine', 'hull', 'vaults', 'tug', 'orbit', 'depot', 'harbor', 'terra', 'outpost', 'landing', 'escape', 'paper', 'files', 'hour', 'assembly', 'price', 'keel', 'keeper', 'reckoning', 'eight', 'outworks', 'run', 'daily'].map(k => `<a class="ch" href="#${k}">${MISSIONS[k].label.split(' · ').pop()}</a>`).join(' ');
function buildMoves() { // rebuilt each time the pause menu opens, so the names match the controller or keyboard in use
const MOVES = [
  ['Fighting', [[KEY.atk, 'Tap for a string of four blows; it changes every time. Point the stick at who you want: she steps in to reach them. In a string, push in at him for close work, pull away for boots, go across for hooks. Hold to charge a heavy blow.'], [KEY.atk + ' from a sprint', 'Running knee: all her weight in it. Straight off a vault it\'s her boots.'], [KEY.sh + ' from a sprint', 'Slide: under his swing, and take his legs.'],
    [KEY.atk + ' out of a roll', 'She comes up from the floor and the fist comes with her. After a leap back, she springs straight in again.'], [KEY.atk + ' at somebody behind her', 'An elbow if he\'s close, a heel if he isn\'t. She doesn\'t turn round first.'], [KEY.atk + ' again after a heavy', 'Back fist: round with the weight of it, and everybody within reach.'], [KEY.atk + ' after a counter', 'The opening: her next strike lands half again as hard.'], [KEY.sh, 'Shove; grab and throw anyone who isn\'t heavy. With the grapple: pull at range.'],
    ...(SAVE.lamp || FF ? [[KEY.lamp, 'The signal laser, on Harbor. Tap for a pulse. Hold to aim: let go once it narrows for a full shot, or use ' + KEY.atk + ' as the trigger and hold it to keep the beam lit. Where you hit matters. Too much in a hurry shuts it down.']] : []),
    [KEY.dg, 'Dodge. Late in a windup (red ring): counter.'], [KEY.atk + ' on a beaten enemy', 'Takedown, when they\'re staggered and low.'], ['Walls, acid, crates', 'Throw them into it. The room does the work.'], [KEY.sh + ' with a wall behind them', 'Wall slam: drive them into it.'], [KEY.dg + ' on an armed swing', 'Disarm: take the bar and use it. It bends in the end.'], [KEY.dg + ' into a charge', 'Reversal: send him on, faster, into whatever\'s there.']]],
  ['Moving', [[KEY.sprint, 'Sprint. Too long and she has to stop for breath.'], ['Sprint at cover', 'Vault anything waist high.'],
    ['Reverse at speed', 'Skid. Too fast into a wall and she goes down.'], [KEY.dg + ' while moving', 'Roll.'], [KEY.use, 'Use, talk, take whatever\'s in reach.']]],
  ['On Harbor', [['Suit filter', 'Drains outside, faster in storms. Shelter indoors; carry spares.'], ['Haul', 'Salvage has weight. Heavy hauls slow you. Bank it at the skiff.'],
    [KEY.use + ' with nothing near', 'Drop the last thing you picked up.'], ['Acid', 'Stay out of it. Knock them in.']]],
  ['Menus', GP_ON() ? [['Start', 'Pause: settings, moves, chapters.'], ['D-pad and A', 'Pick an answer; move through any menu. B goes back.'], ['RB', 'Skip the line being said.'], ['View', 'The Record.'], ['Right stick', 'In a menu: scroll.']]
    : [[KEY.pause + (COARSE ? '' : ' / P'), 'Pause: settings, moves, chapters.'], [KEY.pick.split(' ')[0], 'Pick an answer when someone asks.'], ...(COARSE ? [] : [['M', 'Mute.']])]]];
{ const learned = SKILLS.filter(s => s.got()); if (learned.length) MOVES.push(['What Tender has learned', learned.map(s => [s.name, s.how])]); }
$('movelist').innerHTML = MOVES.map(([h, rows]) => `<h5>${h}</h5>` + rows.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')).join('');
}
buildMoves();

// ---- floating stick: wherever the left thumb lands
const stickHome = () => { stickEl.style.left = ''; stickEl.style.top = ''; stickEl.style.bottom = ''; stickEl.style.right = ''; };
canvas.addEventListener('pointerdown', e => {
  if (!COARSE || stick.id !== null || G.paused) return;
  const left = SET.lefty ? e.clientX > innerWidth * .55 : e.clientX < innerWidth * .45;
  if (!left || e.clientY < innerHeight * .25) return;
  e.stopImmediatePropagation(); audio();
  stick.id = e.pointerId; stick.cx = e.clientX; stick.cy = e.clientY;
  stickEl.style.left = (e.clientX - 66) + 'px'; stickEl.style.top = (e.clientY - 66) + 'px'; stickEl.style.bottom = 'auto'; stickEl.style.right = 'auto';
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { } moveStick(e);
}, { capture: true });
canvas.addEventListener('pointermove', e => { if (e.pointerId === stick.id) { moveStick(e); e.stopImmediatePropagation(); } }, { capture: true });
const endFloat = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickHome(); e.stopImmediatePropagation(); } };
canvas.addEventListener('pointerup', endFloat, { capture: true }); canvas.addEventListener('pointercancel', endFloat, { capture: true });

// ---- context label on USE, charge ring on STRIKE
const VERB = id => !id ? 'USE' : /^go-/.test(id) ? 'GO' : /^talk|^b-(marg|tobias|gauge|idris)/.test(id) ? 'TALK' : /^gear/.test(id) ? 'GEAR' : id === 'ledger' ? 'BOOKS' : /^drop/.test(id) ? 'DROP' : /^lock/.test(id) ? 'CUT' : id === 'crate' ? 'OPEN'
  : id === 'lantern' ? 'LIGHT' : id === 'seal' ? 'SEAL' : id === 'relay' ? 'POWER' : /logs|charter/.test(id) ? 'READ' : id === 'panel' ? 'DOOR' : id === 'console' ? 'BURN' : /^civ/.test(id) ? 'HELP' : 'TAKE';
let uiT = 0, uiCh = false, uiRdy = false;
function uiTick(dt) {
  lampHud();
  uiT -= dt;
  if (uiT <= 0) { uiT = .12; const ut = useTarget(); $('bUl').textContent = ut ? VERB(ut) : HB && HBS.carried && HBS.carried.length ? 'DROP' : 'USE'; $('bU').classList.toggle('live', !!ut || (HB && HBS.carried && HBS.carried.length > 0)); }
  // the charge shows outside the button, where the thumb isn't: a ring that fills, then turns white and beats when letting go lands the heavy
  const ch = player.state === 'charging', ready = ch && player.st >= HEAVY_READY; if (ch !== uiCh) { uiCh = ch; $('bA').classList.toggle('charging', ch); } if (ready !== uiRdy) { uiRdy = ready; $('bA').classList.toggle('ready', ready); $('bA').lastElementChild.textContent = ready ? 'LET GO' : 'STRIKE'; }
  if (ch && !ready) $('bA').style.setProperty('--ch', Math.min(100, player.st / HEAVY_READY * 100) + '%');
  // low health vignette, low filter pulse
  const hp = player.hp; $('vig').style.opacity = hp < 35 && G.phase === 'play' ? ((1 - hp / 35) * .55 * (.75 + .25 * Math.sin(G.t * 6))).toFixed(3) : 0;
  if (HB) { const low = HBS.filter < .2 && G.phase === 'play'; $('fuel').classList.toggle('warn', low); if (low) { G.filterBeep = (G.filterBeep || 0) - dt; if (G.filterBeep <= 0) { G.filterBeep = 2; tone(1320, .08, 'square', .03); } } }
  markerTick(dt); tutTick(); tipTick(dt);
}

// ---- damage direction: a red bloom on the side the hit came from
function hitFrom(fx, fz) {
  const a = Math.atan2(-fx, -fz) - Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw)); // angle of the attacker relative to where the camera looks
  const sx = Math.sin(a), sy = -Math.cos(a), d = $('dmg');
  d.style.setProperty('--dx', (50 - sx * 46) + '%'); d.style.setProperty('--dy', (50 + sy * 46) + '%');
  d.style.transition = 'none'; d.style.opacity = 1; requestAnimationFrame(() => { d.style.transition = 'opacity .6s'; d.style.opacity = 0; });
}

// ---- objective marker: a bobbing chevron over the next goal, an arrow at the screen edge when it's off-screen
const KEYS = ['engineer', 'evalock', 'aftlock', 'console', 'lantern', 'seal', 'relay', 'charter', 'bell', 'b-roll', 'b-marg', 'b-tobias', 'crate', 'core', 't-core', 'op-lock', 'op-core', 'es-transponder', 'es-cache', 'l-lamp', 'l-swing', 'f2-pod', 'r-core', 'logs', 'ledger'];
const chev = new THREE.Mesh(new THREE.ConeGeometry(.28, .55, 4), new THREE.MeshBasicMaterial({ color: 0xffb347, depthTest: false, fog: false, transparent: true, opacity: .9 }));
chev.rotation.x = Math.PI; chev.renderOrder = 20; chev.visible = false; scene.add(chev);
const _mv = new THREE.Vector3();
function markerTarget() {
  if (CO) return COS.goal; if (PA || FI || HR || AS || PR || KL || KP || RK) { const s = XS.paper || XS.files || XS.hour || XS.assembly || XS.price || XS.keel || XS.keeper || XS.reckoning || XS.eight; return s ? s.goal() : null; }
  if (HB && HBS.extract && !HBS.done) return { x: 0, z: -1 };
  if (MW && MWS.phase === 'festival' && !MWS.samiMet) return { x: MWS.samiS.x, z: MWS.samiS.z };
  if (ST && STS.phase === 'vaults') return { x: STS.ruthS.x, z: STS.ruthS.z };
  if (TG) { const n = exileNext(), u = n && USES.find(q => q.id === { harbor: 'drop-lander', terra: 'drop-terra', outpost: 'drop-outpost', crate: 'crate', landing: 'drop-landing', escape: 'drop-escape' }[n.k]) || !n && SAVE.reportedKilled && !SAVE.eight && USES.find(q => q.id === 'go-paper'); return u ? { x: u.x, z: u.z } : null; } // the next story drop, on the board
  if (MW && MWS.phase === 'rescue') { const w = MWS.civs.filter(c => c.rescue && c.state === 'wait'), f = MWS.civs.filter(c => c.state === 'follow').length, d = c => Math.hypot(c.x - player.x, c.z - player.z); return f >= 3 || !w.length ? { x: 0, z: -12 } : w.reduce((a, b) => (d(b) < d(a) ? b : a)); }
  if (FF && typeof TOW !== 'undefined' && TOW.it && !TOW.on && !TOW.lid) return { x: TOW.x, z: TOW.z };
  if (FF && HBS.items.some(i => i.taken && /f2-pod/.test(i.id)) && !HBS.done && !enemies.some(e => e.alive && e.loot)) return { x: 0, z: -1 };
  if (RN && RNS.core && !RNS.core.taken && RNS.core.x < 150) return { x: RNS.core.x, z: RNS.core.z }; // knocked off her back up here
  if (RN && RNS.core && !RNS.core.taken && RNS.lift) { if (player.x > 150) return { x: 208, z: -62 }; if (player.z < -40) return RNS.lift.powered ? { x: 0, z: -58.4 } : { x: 4.4, z: -50 }; return { x: 0, z: -44 }; }
  if (RN && RNS.core && RNS.core.taken && player.x > 150) return { x: 208, z: -45.5 };
  if (MED) { if (MEDS.step === 'walk' || MEDS.step === 'photo') return { x: -18.5, z: -146 }; if (MEDS.step === 'chase') return { x: 2, z: -200 }; if (MEDS.step === 'chase2') return { x: 0, z: -414 }; if (MEDS.step === 'case') return { x: MEDS.caseM.position.x, z: MEDS.caseM.position.z }; return null; }
  if (MF) { const poi = [['statue', -24, -150], ['ball', 4.5, -70], ['spoke', 0, -432]].find(p => !MER.seen[p[0]]); return poi ? { x: poi[1], z: poi[2] } : null; }
  let best = null;
  for (const id of KEYS) { const u = USES.find(x => x.id === id); if (u && (!u.can || u.can())) { best = u; break; } }
  return best ? { x: best.x, z: best.z } : null;
}
// on a phone the arrow comes in along its own line until it's clear of the thumbs, the buttons and the plates
const EDGE = { rects: [], at: -9, k: 1, t: -9, now: 0 }, EDGE_OFF = ['stick', 'bR', 'bA', 'bS', 'bD', 'bU', 'hp', 'count', 'spinw', 'obj', 'cap', 'tip', 'hint', 'tut'], EDGE_PAD = 26;
function edgeClear(x, y) { // how far out along that line, 1 = the edge
  const now = (capEl.classList.contains('on') ? capEl.textContent.length : 0) + ($('tip').hidden ? 0 : 1000) + (hintEl.classList.contains('on') ? 2000 : 0);
  if (now !== EDGE.now || G.t - EDGE.at > .3 || G.t < EDGE.at) { EDGE.at = G.t; EDGE.now = now; EDGE.rects.length = 0; for (const id of EDGE_OFF) { const el = $(id); if (!el || el.hidden || ((id === 'cap' || id === 'hint') && !el.classList.contains('on'))) continue; const r = el.getBoundingClientRect(); if (r.width) EDGE.rects.push(r); }
    EDGE.l = $('hp').getBoundingClientRect().left + 8; EDGE.r = $('count').getBoundingClientRect().right - 8; } // the plates already stand clear of the notch
  const cx = innerWidth / 2, cy = innerHeight / 2;
  for (let k = 1; k > .42; k -= .03) { const px = cx + (x - cx) * k, py = cy + (y - cy) * k; let ok = px > EDGE.l && px < EDGE.r; for (const r of EDGE.rects) if (px > r.left - EDGE_PAD && px < r.right + EDGE_PAD && py > r.top - EDGE_PAD && py < r.bottom + EDGE_PAD) { ok = false; break; } if (ok) return k; }
  return 1;
}
function markerTick(dt) {
  const t = G.phase === 'play' && !G.cut ? markerTarget() : null, edge = $('edge');
  if (!t || Math.hypot(t.x - player.x, t.y === undefined ? 0 : t.y - player.fy - 1, t.z - player.z) < 2.2) { chev.visible = false; edge.hidden = true; return; }
  chev.visible = true; chev.position.set(t.x, (t.y === undefined ? 2.6 : t.y + 1.8) + Math.sin(G.t * 3) * .15, t.z); chev.scale.setScalar(t.y === undefined ? 1 : Math.max(1, camera.position.distanceTo(chev.position) * .06)); chev.rotation.y += dt * 2;
  _mv.set(t.x, t.y ?? 1.5, t.z).project(camera);
  const on = _mv.z < 1 && Math.abs(_mv.x) < .92 && Math.abs(_mv.y) < .88;
  edge.hidden = on; if (on) return;
  let x = _mv.x, y = _mv.y; if (_mv.z > 1) { x = -x; y = -y; }
  const a = Math.atan2(x, y), r = Math.min(.86 / Math.max(Math.abs(Math.sin(a)), 1e-3), .82 / Math.max(Math.abs(Math.cos(a)), 1e-3));
  let sx = (Math.sin(a) * Math.min(r, 1) * .5 + .5) * innerWidth / UIZ, sy = (-Math.cos(a) * Math.min(r, 1) * .5 + .5) * innerHeight / UIZ;
  if (COARSE) { const k = edgeClear(sx, sy); EDGE.k = G.t - EDGE.t < .1 ? damp(EDGE.k, k, 14, dt) : k; EDGE.t = G.t; sx = innerWidth / 2 + (sx - innerWidth / 2) * EDGE.k; sy = innerHeight / 2 + (sy - innerHeight / 2) * EDGE.k; } // only how far out it sits is eased, so it swings round her and never cuts across
  edge.style.left = (sx - 11) + 'px'; edge.style.top = (sy - 11) + 'px'; edge.style.transform = `rotate(${a}rad)`;
}

// ---- first time on the tug: a short checklist
const TUT_L = () => [['move', 'Move'], ['sprint', `Sprint (${KEY.sprint})`], ['strike', `Strike (${KEY.atk})`], ['shove', `Shove (${KEY.sh})`], ['dodge', `Dodge (${KEY.dg})`], ['use', `Use something (${KEY.use})`]];
function setHTML(el, h) { if (el.qbHTML !== h || !el.firstChild) { el.qbHTML = h; el.innerHTML = h; } } // the checklists are asked for every frame; the page is only touched when one changes
const tut = { on: TG && !SAVE.tutDone, done: {}, sx: null };
function tutTick() {
  if (!tut.on || G.phase !== 'play') return;
  const p = player; if (tut.sx === null) { tut.sx = p.x; tut.sz = p.z; }
  if (Math.hypot(p.x - tut.sx, p.z - tut.sz) > 3) tut.done.move = 1;
  if (p.sprinting) tut.done.sprint = 1; if ((isBlow(p.state) || p.state === 'heavy' || p.state === 'charging')) tut.done.strike = 1;
  if (p.state === 'shove' || p.state === 'throw') tut.done.shove = 1; if (p.state === 'dodge') tut.done.dodge = 1; if (p.state === 'use' || G.choosing || !$('panel').hidden) tut.done.use = 1;
  const el = $('tut'); el.hidden = false;
  setHTML(el, '<b>ON THE TUG</b>' + TUT_L().map(([k, l]) => `<div class="${tut.done[k] ? 'ok' : 'todo'}">${l}</div>`).join(''));
  if (TUT_L().every(([k]) => tut.done[k])) { tut.on = false; SAVE.tutDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500);
    say(L('SEALER', 'Captain Sealer has watched you punch the air of his mess. He is satisfied you can do it on a planet.')); }
}

// ---- first-time tips: each shows once, at the moment it becomes useful, and the save remembers it
SAVE.tips = SAVE.tips || {};
const nearE = (r, f) => enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < r && f(e));
const TIPS = [
  ['pause', () => G.playT > 8 && !tut.on && !TG, () => `${KEY.pause} pauses: settings, graphics, the move list and every chapter.`],
  ['counter', () => nearE(3.4, e => e.state === 'windup' && e.st / e.T.windup > .35), () => `A red ring means a blow is coming. ${KEY.dg} late in the windup to counter.`],
  ['takedown', () => nearE(2.8, e => e.state === 'stagger' && e.hp < e.T.hp * .45), () => `Staggered and beaten: ${KEY.atk} now for a takedown.`],
  ['heavy', () => G.strikes >= 6, () => `Hold ${KEY.atk} to charge a heavy blow. It knocks the big ones back.`],
  ['throw', () => G.count >= 2 && !G.shoved, () => `${KEY.sh} grabs and throws. ${HB ? 'Walls, acid and crates' : MF ? 'Walls, rails and planters' : 'Walls, doors and crates'} do the rest.`],
  ['vault', () => player.sprinting && blockers.some(b => b.y1 >= .35 && b.y1 <= 1.35 && b.on !== false && Math.hypot(clamp(player.x, b.x0, b.x1) - player.x, clamp(player.z, b.z0, b.z1) - player.z) < 2.6), () => 'Keep sprinting at waist-high cover to vault straight over it.'],
  ['pant', () => player.state === 'pant', () => HB ? 'Winded. One point one g tires her fast: sprint in bursts.' : 'Winded. Sprint in bursts and she won\'t have to stop.'],
  ['acid', () => POOLS.length > 0 && POOLS.some(q => Math.hypot(q.x - player.x, q.z - player.z) < q.r + 3), () => 'Acid. Stay out of it, and knock them into it.'],
  ['haul', () => HB && HBS.carried && HBS.carried.length > 0, () => 'Salvage has weight. The heavier the haul, the slower she is. Bank it at the skiff\'s pad ring.'],
  ['haulfull', () => HB && HBS.load / haulCap() > .8, () => `Nearly at your carry limit. Bank it at the skiff, or ${KEY.use} with nothing in reach drops the last thing you took.`],
  ['filter', () => HB && HBS.filter < .55, () => 'Your suit filter drains outside, faster in storms. Indoors it barely moves. Spares top it up.'],
];
const tip = { t: 0, gap: 0 };
// ---- the first week on the tug: once the basics are done, a second short list for the loop itself
const WEEK = [['board', 'Take a contract from the board'], ['market', 'Check the market (on the board)'], ['book', 'Pay into the book (Sealer\'s books)'], ['crew2', 'Take two crew down at once'], ['log', 'Read a Landing log (bay, left wall)'], ['helm', 'Take the helm (cockpit)']];
function weekMark(k) { SAVE.week = SAVE.week || {}; if (SAVE.week[k]) return; SAVE.week[k] = 1; saveGame(); }
function weekTick() {
  if (!TG || tut.on || !SAVE.tutDone || SAVE.weekDone || G.phase !== 'play') return; const el = $('tut'); el.hidden = false; const W = SAVE.week || {};
  setHTML(el, '<b>THE FIRST WEEK</b>' + WEEK.map(([k, l]) => `<div class="${W[k] ? 'ok' : 'todo'}">${l}</div>`).join(''));
  if (WEEK.every(([k]) => W[k])) { SAVE.weekDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500); say(L('SEALER', 'A week aboard and you know where everything is. Captain Sealer is almost proud. Don\'t tell anyone.')); }
}
TIPS.push(
  ['tBoard', () => TG && Math.hypot(player.x - 5, player.z + 17.8) < 3, () => 'The board holds three contracts: your tier, one easier, one harder. The ones you leave expire. The market\'s on there too.'],
  ['tBook', () => TG && Math.hypot(player.x, player.z + 7.6) < 2.5, () => 'Sealer\'s books: refits, his debt, and remission. Every 600 hours buys a year off the Drop.'],
  ['tHelm', () => TG && player.z > 12, () => `The helm: ${KEY.use} to fly the tug. Drop windows, space salvage, or dock at the Spine.`],
  ['tCrew', () => TG && Object.keys(SAVE.injured || {}).length > 0, () => 'Crew who go down on a drop sit out the next one. Pay to heal them from the board, or let them rest.'],
  ['tStorm', () => RN && WXF.state === 'coming', () => 'A storm front is coming: the timer is on your objective. When it hits, the skiff can only wait so long.'],
  ['tSecret', () => RN && RNS.secret && !RNS.secret.open && Math.hypot(player.x - RNS.secret.x, player.z - RNS.secret.z) < 6, () => 'Something glints under the grit. Landing-era caches hold logs Miriam will want.'],
  ['tTrav', () => RN && RNS.trench && Math.abs(player.x - 11.6) < 2.5, () => `The trench: the grapple (tug bench) gets you across to the cache. The tower line is a fast way to the bunker.`],
  ['tNight', () => RN && RNS.c && RNS.c.night && G.playT > 4, () => 'A night drop: your lamp, glowing acid, and 30% more pay.'],
);
function tipTick(dt) {
  weekTick();
  if (G.phase === 'play' && !G.paused) G.playT = (G.playT || 0) + dt;
  const st = player.state; if (st !== tip.last) { if (isBlow(st)) G.strikes = (G.strikes || 0) + 1; if (st === 'charging' || st === 'heavy') G.strikes = -99; if (st === 'shove' || st === 'throw' || st === 'grapple') G.shoved = true; tip.last = st; }
  const el = $('tip');
  if (tip.t > 0) { tip.t -= dt; if (tip.t <= 0) el.hidden = true; return; }
  if (COARSE && hintEl.classList.contains('on')) return; // one line at a time up there
  tip.gap -= dt;
  if (SET.tips === false || tip.gap > 0 || inAGame() || G.phase !== 'play' || G.cut || G.choosing || G.panelOpen || tut.on || G.firstSteps || HB && HBS.done || (HB && HBS.dropT !== undefined && !HBS.landed)) return;
  for (const [id, cond, text] of TIPS) {
    if (SAVE.tips[id]) continue; let ok = false; try { ok = cond(); } catch (e) { }
    if (!ok) continue;
    SAVE.tips[id] = 1; saveGame(); $('tiptxt').textContent = text(); el.hidden = false; tip.t = 7; tip.gap = 5; tone(880, .06, 'sine', .03); break;
  }
}
window.QB_TIPS = TIPS;

// ---- tug panels: gear, ledger, contracts
function openPanel(title, render) { G.panelOpen = true; G.input = false; $('ptitle').textContent = title; $('panel').hidden = false; G.panelRender = render; render($('pbody')); }
function closePanel() { $('panel').hidden = true; G.panelOpen = false; G.input = true; }
$('pclose').onclick = closePanel;
$('panel').addEventListener('click', e => { if (e.target === $('panel')) closePanel(); });
const wallet = () => `<div class="wallet">Your hours <b>${SAVE.hours} h</b></div>`;
function buyCard(f, owned, onBuy) {
  const d = document.createElement('div'); d.className = 'gc' + (owned ? ' owned' : '');
  d.innerHTML = `<h4>${f.name}</h4><p>${f.desc[0].toUpperCase() + f.desc.slice(1)}.</p><div class="row"><span class="cost">${owned ? 'Fitted' : f.cost + ' h'}</span>${owned ? '' : `<button type="button"${SAVE.hours < f.cost ? ' disabled' : ''}>Buy</button>`}</div>`;
  const b = d.querySelector('button'); if (b) b.onclick = () => { if (SAVE.hours < f.cost) return; SAVE.hours -= f.cost; onBuy(); saveGame(); $('cnt').textContent = SAVE.hours; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05); G.panelRender($('pbody')); };
  return d;
}
function gearPanel() { openPanel('Gear bench', body => { body.innerHTML = wallet() + '<div class="cards"></div>'; const c = body.querySelector('.cards'); for (const g of GEAR) if (!g.lamp || SAVE.lamp) c.appendChild(buyCard(g, !!SAVE[g.id], () => { SAVE[g.id] = 1; })); }); }
function bookPay(tug) { SAVE.debt = Math.max(0, (SAVE.debt ?? 4000) - Math.round(tug * .5)); saveGame(); }
const REMIT_YEAR = 600, SENTENCE = 40; // a year off the Drop costs six hundred hours paid to the Concession; life is forty years
function bookHTML() { const debt = SAVE.debt ?? 4000, yrs = Math.floor((SAVE.remit || 0) / REMIT_YEAR), part = ((SAVE.remit || 0) % REMIT_YEAR) / REMIT_YEAR;
  return `<div class="gc"><h4>The book</h4><div class="stat"><span>Sealer's debt to the Concession</span>${debt} h${debt ? '' : ' · paid off'}<span>Your sentence</span>Life, on the Drop (${SENTENCE} years, they call it)<span>Bought off</span>${yrs} year${yrs === 1 ? '' : 's'} · ${Math.round(part * 100)}% of the next</div>
    <div class="row"><span>Freedom</span><span class="dots">${'●'.repeat(Math.min(10, Math.floor(yrs / 4)))}${'○'.repeat(Math.max(0, 10 - Math.floor(yrs / 4)))}</span></div></div>`; }
function ledgerPanel() { openPanel('Sealer\'s books · refit the tug', body => {
  body.innerHTML = wallet() + bookHTML() + standHTML() + '<div class="psec">Refits</div><div class="cards" id="refc"></div><div class="psec">Pay it down</div><div class="cards" id="payc"></div>';
  const c = body.querySelector('#refc'); for (const f of REFITS) c.appendChild(buyCard(f, !!SAVE.tug[f.id], () => { SAVE.tug[f.id] = 1; }));
  const pc = body.querySelector('#payc'), debt = SAVE.debt ?? 4000;
  if (debt > 0) pc.appendChild(buyCard({ name: 'Toward Sealer\'s debt', desc: 'pay 100 hours of the tug\'s debt to the Concession. Sealer notices', cost: 100 }, false, () => { SAVE.debt = Math.max(0, debt - 100); SAVE.debtPaid = (SAVE.debtPaid || 0) + 100; weekMark('book');
    if (SAVE.debtPaid % 500 === 0) { SAVE.loyal.sealer = Math.min(3, (SAVE.loyal.sealer || 0) + 1); say(L('SEALER', 'You paid my debt. Again. I don\'t know what to do with people who do that.')); } }));
  pc.appendChild(buyCard({ name: 'Remission', desc: `buy time off the sentence: ${REMIT_YEAR / 4} hours is a season. Four seasons, a year`, cost: REMIT_YEAR / 4 }, false, () => { SAVE.remit = (SAVE.remit || 0) + REMIT_YEAR / 4; weekMark('book');
    if (SAVE.remit % REMIT_YEAR === 0) say(`A year off the Drop. ${SENTENCE - SAVE.remit / REMIT_YEAR} to go. I mark it on the bulkhead by my bunk, like everyone on the Drop.`); }));
}); }
function contractPanel(kind) {
  let crew = [SAVE.companion, SAVE.companion2].filter(n => n && COMPANIONS[n] && !(n === 'MIRIAM' && SAVE.landing) && !(SAVE.injured || {})[n]), sel = 1;
  weekMark('market'); openPanel(kind === 'daily' ? 'Daily contract' : 'Contract board', body => {
    const list = kind === 'daily' ? [makeDaily()] : boardFill().map(boardContract), c = list[Math.min(sel, list.length - 1)], d = kind === 'daily' ? (SAVE.daily || {})[c.daily] : null;
    const payOf = c => Math.round((1 + .25 * (c.tier - 1)) * (c.site === 'ruin' ? 1.3 : 1) * ((SAVE.tug || {}).workshop ? 1.15 : 1) * 100);
    const risk = c => '▲'.repeat(Math.max(1, c.risk || c.tier)) + '△'.repeat(Math.max(0, 5 - Math.max(1, c.risk || c.tier)));
    body.innerHTML = wallet() + `<div class="cards" id="conc"></div>
      <div class="gc"><h4>The market · this week</h4><div class="stat">${Object.keys(MKT.m).map(k => `<span>${MKT.label[k]}</span>${Math.round(MKT.m[k] * 100)}%${k === MKT.hot ? ' · wanted on Meridian' : ''}${k === MKT.ow ? ' · Outworks buyer +25%' : ''}`).join('')}<span>Lindqvist's cut</span>${Math.round(MKT.cut * 100)}%</div>
      <div class="row"><span>Sell to</span><span><button type="button" id="sellC"${SAVE.sellTo === 'outworks' ? '' : ' disabled'}>Concession</button> <button type="button" id="sellO"${SAVE.sellTo === 'outworks' ? ' disabled' : ''}>Outworks buyer</button></span></div></div>
      <div class="psec">Who comes down</div><div class="cards" id="crewc"></div><div class="pfoot"><button class="pbtn" id="pdrop" type="button">Drop</button></div>`;
    const cc0 = body.querySelector('#conc');
    list.forEach((k, i) => { const parts = k.name.split(' · '), el = document.createElement('div'); el.className = 'gc' + (i === sel || list.length === 1 ? ' sel' : '');
      el.innerHTML = `<h4>${parts[0]}</h4><div class="stat"><span>Site</span>${parts[1]}<span>Against</span>${parts[2]}<span>Weather</span>${parts[3]}<span>Risk</span>${risk(k)}<span>Pay</span>${payOf(k)}% of base${k.exp ? `<span>Expires</span>after ${k.exp} more drop${k.exp > 1 ? 's' : ''}` : ''}${d ? `<span>Today's best</span>${Math.floor(d.time / 60)}m ${d.time % 60}s · ${d.haul} h` : ''}</div>`;
      el.style.cursor = 'pointer'; el.onclick = () => { sel = i; G.panelRender(body); }; cc0.appendChild(el); });
    body.querySelector('#sellC').onclick = () => { SAVE.sellTo = 'concession'; saveGame(); G.panelRender(body); };
    body.querySelector('#sellO').onclick = () => { SAVE.sellTo = 'outworks'; saveGame(); say(L('SEALER', 'The Outworks buyer. Lindqvist\'s people count what we bring up, you know. They notice what isn\'t there.')); G.panelRender(body); };
    const cc = body.querySelector('#crewc'), opts = [[null, 'Alone', 'Nobody to slow you down. Nobody to help.'], ['NOOR', 'Noor', 'Marks salvage, swaps your filter once.'], ['RUSLAN', 'Ruslan', 'Fights beside you.']];
    if (!SAVE.landing) opts.push(['MIRIAM', 'Miriam', 'Knows what\'s worth carrying: +20% salvage.']);
    const arcN = c.arc; if (arcN && !crew.includes(arcN)) crew = [arcN, ...crew.filter(x => x !== arcN)].slice(0, 2);
    const INJ = SAVE.injured || {}, heal = (SAVE.tug || {}).medbay ? 40 : 80;
    for (const [k, n, t] of opts) { const el = document.createElement('div'), hurt = k && INJ[k], on = k ? crew.includes(k) : !crew.length; el.className = 'gc' + (on ? ' sel' : '') + (hurt ? ' owned' : ''); const tr = k ? loyal(COMPANIONS[k].key) : 0;
      el.innerHTML = `<h4>${n}${k === arcN ? ' · their job' : ''}</h4><p>${hurt ? `Hurt on the last drop. Resting in a bunk${(SAVE.tug || {}).medbay ? ' in the med bay' : ''}.` : t}</p>${k ? `<div class="row"><span>Trust</span><span class="dots">${'●'.repeat(Math.max(0, tr))}${'○'.repeat(Math.max(0, 3 - tr))}</span></div>` : ''}${hurt ? `<div class="row"><span class="cost">Heal now · ${heal} h</span><button type="button"${SAVE.hours < heal ? ' disabled' : ''}>Pay</button></div>` : ''}`;
      if (hurt) { el.querySelector('button').onclick = e => { e.stopPropagation(); if (SAVE.hours < heal) return; SAVE.hours -= heal; delete SAVE.injured[k]; saveGame(); $('cnt').textContent = SAVE.hours; G.panelRender(body); }; }
      else { el.style.cursor = 'pointer'; el.onclick = () => { if (!k) crew = arcN ? [arcN] : []; else if (crew.includes(k)) { if (k !== arcN) crew = crew.filter(x => x !== k); } else crew = [...crew, k].slice(-2); if (arcN && !crew.includes(arcN)) crew = [arcN, crew[crew.length - 1]].filter(Boolean); G.panelRender(body); }; }
      cc.appendChild(el); }
    if (crew.length > 1) cc.insertAdjacentHTML('afterend', '<p style="opacity:.75;margin:6px 2px">Two crew: two pairs of hands, and each extra one takes a 6% share.</p>');
    body.querySelector('#pdrop').onclick = () => { SAVE.companion = crew[0] || null; SAVE.companion2 = crew[1] || null; if (kind !== 'daily') { const b = SAVE.board[Math.min(sel, SAVE.board.length - 1)]; SAVE.pick = { ...b }; } saveGame(); closePanel(); G.input = false;
      say(L('SEALER', kind === 'daily' ? 'Today\'s contract. Everyone on the concession gets the same one. Beat them.' : 'Contract work. Captain Sealer\'s favourite kind: other people\'s risk.')); SFX.rumble(1.5);
      after(() => { location.hash = kind === 'daily' ? 'daily' : 'run'; }, 1800); };
  });
}
function logsPanel() { if ((SAVE.logs || []).length) weekMark('log'); openPanel('Landing logs', body => { const got = (SAVE.logs || []).slice().sort((a, b) => a - b);
  body.innerHTML = `<div class="wallet">Recovered <b>${got.length} of ${LOGS.length}</b></div>` + (got.length ? got.map(i => `<div class="gc"><h4>${LOGS[i].who}</h4><p>${LOGS[i].text}</p><p style="opacity:.7">Miriam: ${LOGS[i].miriam}</p></div>`).join('') : '<p>Nothing yet. Landing-era caches turn up under the grit on contract sites. They glint when you\'re close.</p>'); }); }
if (TG) {
  for (const g of GEAR) { const u = USES.find(x => x.id === 'gear-' + g.id); if (u) u.use = gearPanel; }
  const lu = USES.find(x => x.id === 'ledger'); if (lu) lu.use = ledgerPanel;
  const cu = USES.find(x => x.id === 'drop-contract'); if (cu) cu.use = () => contractPanel('run');
  const du = USES.find(x => x.id === 'drop-daily'); if (du) du.use = () => contractPanel('daily');
  // the logs terminal and the book, on the bay's left wall
  { const scr = box(.08, .7, 1, M.screen, -5.42, 1.5, -18.6, level); const t = new THREE.Mesh(new THREE.PlaneGeometry(.95, .22), new THREE.MeshBasicMaterial({ map: signTex('LANDING LOGS', '#20262c', '#e7d9b0', 512, 96, 46) })); t.position.set(-5.36, 2.05, -18.6); t.rotation.y = Math.PI / 2; level.add(t);
    USES.push({ id: 'logs', x: -4.6, z: -18.6, r: 1.6, label: () => `${KEY.use}: read the Landing logs (${(SAVE.logs || []).length})`, use: logsPanel }); }
  boardFill();
}

// debug hooks for automated playtests
window.QB = { LOT, LITE, SOLID, moveCircle, FACES, marker: () => markerTarget(), XS, SIDE, LMS, capSkip: () => { if (capCur) capT = Math.min(capT, .02); return capCur ? [capCur.who, capCur.text] : null; }, scene, MER, MEDS, poseFor, RECORD, recordPanel, TUGX, SCENES, queueLen: () => queue.length, stand, standAdd, DPS, ORB, TRAV, allyHurt, ARCS, CREW, WXF, LOGS, MKT, boardFill, TRAM, FACES, swingArc, hitFlash, humanoid, FFX, renderer, playerDown, endMission, PRINTS, PUFFS, FIX, ATMO, EVS, pickCrew, spawnEnemy, ENEMY_TYPES, RNS, makeContract, POOLS, LDS, BHS, choose, TFS, SAVE, STS, MWS, HBS, USES, AU, AC: () => AC, knockOut, damageEnemy, useTarget, doUse, ENC, G, player, enemies, allies, crates, doors, enc, setDoor, begin, camera, camSet: (y, p) => { camYaw = y; camPitch = p; }, press: a => pressed.add(a), stick };
Object.assign(window.QB, { specialMove, wallBehind, BHS, AU, choose, hurtPlayer, RNS: typeof RNS !== 'undefined' ? RNS : null, RIVALS }); Object.defineProperty(window.QB, 'camYaw', { get: () => camYaw }); Object.defineProperty(window.QB, 'camPitch', { get: () => camPitch }); Object.assign(window.QB, { MISSION, SET, inWalk, blockers, WALK, POST, RIM, MANNER, say, L, FIDGETS, VOICE, bark, BARKS }); // for scripted checks
$('snd').addEventListener('click', e => { e.stopPropagation(); audio(); setMuted(!MUTED); });
setMuted(MUTED);

// ---------------------------------------------------------------- interface size on big desktop screens
// The HUD, captions and menus are drawn in fixed pixels, sized for a window about 800 px tall. On a 1080p or 1440p monitor
// that left everything small in the corners, so with a mouse the whole interface scales up with the window (the 3D view
// doesn't: it already fills it). --vw/--vh stand in for the viewport units in the stylesheet, so they stay true under zoom.
var UIZ = 1;
function uiZoom() { const fine = matchMedia('(pointer:fine)').matches && !document.documentElement.classList.contains('coarse');
  UIZ = fine ? Math.round(Math.min(3, Math.max(1, Math.min(innerHeight / 800, innerWidth / 1420))) * 20) / 20 : 1;
  const R = document.documentElement.style; R.setProperty('--vw', innerWidth / 100 / UIZ + 'px'); R.setProperty('--vh', innerHeight / 100 / UIZ + 'px');
  for (const el of document.body.children) if (el.tagName !== 'CANVAS' && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') el.style.zoom = UIZ === 1 ? '' : UIZ; }
addEventListener('resize', uiZoom); uiZoom(); new MutationObserver(uiZoom).observe(document.body, { childList: true });
window.QB_UIZ = () => UIZ;
