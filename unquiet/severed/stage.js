// Unquiet · Stage: the cast as a band, for music videos. Pick who is up there and what they do, set the tempo (or load
// a song and set where its first beat lands), and every loop stays on the beat. Shots cut on the bar; lights pulse with it.
import * as THREE from './three.module.min.js';
import { buildCharacter, ARM_A } from './si-build.js';
import { G, surfMat } from './si-mat.js';
import { Actor } from './si-anim.js';
import { CLIPS, PERFORM, POSES } from './si-clips.js';
import { CAST, VELL, MERETH, CORRA, ISMAY, AUREL, STILLED, HOLLIS } from './cast.js';

const $ = id => document.getElementById(id), cv = $('c');
const PEOPLE = [['Ode', CAST[0]], ['Calder', CAST[1]], ['Pell', CAST[5]], ['Sable', CAST[6]], ['Citizen', CAST[4]], ['Orsolo', CAST[3]], ['Hollis', HOLLIS],
  ['Vell', VELL], ['Mereth', MERETH], ['Corra', CORRA], ['Aurel', AUREL], ['Ismay', ISMAY], ['A Stilled', STILLED]];
const PROPS = s => s.who === 'Ode' ? [['mic', 'Mic'], ['torch', 'The Torch'], ['none', 'Nothing']] : [['own', 'Their own'], ['mic', 'Mic'], ['none', 'Nothing']];
const ROLES = { lead: 'Out front', groove: 'Beside', drums: 'Drums', keys: 'Keys', off: 'Off stage' };
const movesFor = role => role === 'drums' ? PERFORM.filter(k => CLIPS[k].role === 'drums').concat(['seated'])
  : role === 'keys' ? PERFORM.filter(k => CLIPS[k].role === 'keys' || CLIPS[k].role === 'groove')
    : PERFORM.filter(k => CLIPS[k].role === 'groove' || CLIPS[k].role === 'lead').concat(POSES.filter(k => CLIPS[k].role === 'pose'));
const NAMES = { nod: 'Nod', bounce: 'Bounce', sway: 'Sway', stomp: 'Stomp', march: 'March', headbang: 'Headbang', fistPump: 'Fist pump', armsUp: 'Arms up', clapUp: 'Clap overhead', wave: 'Wave',
  jump: 'Jump', spin: 'Spin', scream: 'Lean back', torchHigh: 'Torch high', sing: 'Sing', belt: 'Belt it out', build: 'Build and drop', keys: 'Play keys', drums: 'Play drums', drumFill: 'Drum fill', seated: 'Sit (still)',
  pPoint: 'Pose: point', pKneel: 'Pose: kneel', pWide: 'Pose: arms wide', pHunch: 'Pose: hunched', pFist: 'Pose: fist up', pSit: 'Pose: sit', pBack: 'Pose: over the shoulder', pSky: 'Pose: look up' };

/* ---------- renderer, camera ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x050608);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 200);
function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.__ox = null; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- the stage ---------- */
const envU = { uControl: { value: -1 }, uSeize: { value: 0 }, uDesat: { value: 0 } };
const mats = {}; const mat = col => mats[col] || (mats[col] = surfMat(envU, new THREE.Color(col).toArray()));
function mk(geo, col, x, y, z, parent = scene) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 4).fill(1), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { f[i * 4 + 1] = 7; f[i * 4 + 2] = 9; }
  geo.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(f, 4));
  const m = new THREE.Mesh(geo, mat(col)); m.position.set(x, y, z); parent.add(m); return m;
}
const add = (geo, m, x, y, z, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
const glow = (col, op = .5) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
mk(new THREE.PlaneGeometry(80, 80), 0x1a1b1d, 0, 0, 0).rotation.x = -Math.PI / 2;
mk(new THREE.BoxGeometry(12, .32, 6.4), 0x2a2a2c, 0, .16, -.6);           // the riser
mk(new THREE.BoxGeometry(12.4, .06, .12), 0x8a7a5a, 0, .33, 2.62);       // its brass lip
mk(new THREE.BoxGeometry(20, 9, .4), 0x141416, 0, 4.5, -5.2);            // back wall
for (const x of [-6.6, 6.6]) mk(new THREE.BoxGeometry(.3, 7.4, .3), 0x3a3a3e, x, 3.7, -3.4); // truss legs
mk(new THREE.BoxGeometry(13.5, .3, .3), 0x3a3a3e, 0, 7.3, -3.4); mk(new THREE.BoxGeometry(13.5, .3, .3), 0x3a3a3e, 0, 7.3, 1.6);
// the Static's mark on the back wall: a broken teal ring with a spark through it
const mark = new THREE.Group(); mark.position.set(0, 4.6, -4.95); scene.add(mark);
{ const ring = add(new THREE.RingGeometry(1.5, 1.66, 64, 1, .5, Math.PI * 2 - 1), glow(0x3fd6c8, .7), 0, 0, 0, mark); ring.rotation.z = Math.PI / 2 + .5;
  const bolt = new THREE.Shape(); bolt.moveTo(-.2, 1.1); bolt.lineTo(.25, .1); bolt.lineTo(-.05, .1); bolt.lineTo(.2, -1.1); bolt.lineTo(-.3, -.05); bolt.lineTo(0, -.05); bolt.closePath();
  add(new THREE.ShapeGeometry(bolt), glow(0x3fd6c8, .7), 0, 0, .01, mark); }
// bulbs along the front truss: they chase on the beat
const bulbs = []; for (let i = 0; i < 18; i++) bulbs.push(add(new THREE.SphereGeometry(.07, 8, 6), glow(0xffd49a, .9), -6.2 + i * 12.4 / 17, 7.08, 1.6));
// beams from the back truss, and where they land
const beamGeo = new THREE.ConeGeometry(1.4, 7.2, 24, 1, true); beamGeo.translate(0, -3.6, 0);
const beams = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(-5 + i * 2, 7.15, -3.4); scene.add(g); const m = add(beamGeo, glow(0x3fd6c8, .07), 0, 0, 0, g); m.material.side = THREE.DoubleSide;
  const pool = add(new THREE.CircleGeometry(1.2, 32), glow(0x3fd6c8, .16), 0, .35, 0); pool.rotation.x = -Math.PI / 2; beams.push({ g, m, pool, i }); }
// haze: soft layers hanging behind the band
const hazeTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 70, 4, 32, 70, 60); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 128); return new THREE.CanvasTexture(c); })();
const hazes = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), new THREE.MeshBasicMaterial({ map: hazeTex, color: 0x3fd6c8, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(0, 2.2 + i * .5, -4.4 + i * .9); scene.add(m); hazes.push(m); }

/* ---------- props: what the band plays, kept simple so the bodies carry the performance ---------- */
const PROP = { wood: 0x5a3a24, chrome: 0x9a9a9e, skin: 0xd8d0bc, shell: 0x3a2a4a, brass: 0xb08a40, dark: 0x1c1c20, key: 0xe8e4d8 };
function drumKit() {
  const g = new THREE.Group(); scene.add(g); const cyl = (r, h, s = 20) => new THREE.CylinderGeometry(r, r, h, s);
  mk(cyl(.2, .06), PROP.dark, 0, .47, 0, g); mk(cyl(.03, .45, 8), PROP.chrome, 0, .22, 0, g);                       // stool
  const bd = mk(cyl(.32, .36), PROP.shell, 0, .66, .82, g); bd.rotation.x = Math.PI / 2;                              // bass drum
  mk(cyl(.31, .01), PROP.skin, 0, .66, 1.01, g).rotation.x = Math.PI / 2;
  mk(cyl(.17, .14), PROP.shell, -.32, .7, .5, g); mk(cyl(.17, .01), PROP.skin, -.32, .775, .5, g);                  // snare
  for (const [x, z] of [[-.16, .72], [.2, .72]]) { const t = mk(cyl(.13, .16), PROP.shell, x, 1.07, z, g); t.rotation.x = -.35; }   // rack toms
  mk(cyl(.2, .3), PROP.shell, .52, .55, .52, g); mk(cyl(.2, .01), PROP.skin, .52, .705, .52, g);                    // floor tom
  mk(cyl(.015, .95, 6), PROP.chrome, -.6, .48, .55, g); for (const y of [.93, .96]) mk(new THREE.CylinderGeometry(.18, .18, .01, 24), PROP.brass, -.6, y, .55, g); // hi-hat
  mk(cyl(.015, 1.35, 6), PROP.chrome, .7, .67, .95, g); const cr = mk(new THREE.CylinderGeometry(.27, .27, .01, 28), PROP.brass, .7, 1.36, .95, g); cr.rotation.x = .3; // crash
  mk(cyl(.015, 1.25, 6), PROP.chrome, -.75, .62, 1.0, g); const rd = mk(new THREE.CylinderGeometry(.24, .24, .01, 28), PROP.brass, -.75, 1.26, 1.0, g); rd.rotation.x = .25;
  return g;
}
function keyStand() {
  const g = new THREE.Group(); scene.add(g);
  for (const s of [-1, 1]) for (const r of [.5, -.5]) mk(new THREE.BoxGeometry(.04, 1.05, .04), PROP.chrome, s * .45, .45, .55, g).rotation.z = s * r;
  mk(new THREE.BoxGeometry(1.62, .08, .34), PROP.dark, 0, .9, .58, g); mk(new THREE.BoxGeometry(1.52, .03, .16), PROP.key, 0, .955, .5, g);
  for (let i = 0; i < 21; i++) if (i % 7 !== 2 && i % 7 !== 6) mk(new THREE.BoxGeometry(.035, .025, .09), PROP.dark, -.76 + i * .0724 + .036, .975, .47, g);
  return g;
}
// a handheld mic, gripped in the right fist like Ode grips the Torch, so any of the cast can take the song
function handMic(a) {
  if (a.handMic) return a.handMic; const g = new THREE.Group(); g.position.set(-.01, -.06, .03); g.rotation.set(1.35, 0, -ARM_A); a.rig.by.handR.add(g);
  mk(new THREE.CylinderGeometry(.021, .015, .2, 10), PROP.dark, 0, .04, 0, g); mk(new THREE.CylinderGeometry(.03, .022, .03, 12), PROP.chrome, 0, .15, 0, g);
  const h = mk(new THREE.SphereGeometry(.04, 12, 10), PROP.chrome, 0, .19, 0, g); h.scale.y = 1.1; g.traverse(o => o.frustumCulled = false); a.handMic = g; return g;
}
function holdProp(s) { const a = s.a; if (!a) return; const pr = s.prop;
  if (a.def.prop === 'rattle') a.setWeapon(pr === 'torch' ? 'rattle' : 'none'); else if (a.mesh.prop) a.mesh.prop.visible = pr === 'own';
  if (pr === 'mic') handMic(a).visible = true; else if (a.handMic) a.handMic.visible = false; }
function micStand() { const g = new THREE.Group(); scene.add(g); mk(new THREE.CylinderGeometry(.16, .18, .03, 16), PROP.dark, 0, .35, .55, g); mk(new THREE.CylinderGeometry(.013, .013, 1.25, 6), PROP.chrome, 0, .95, .55, g);
  const h = mk(new THREE.CylinderGeometry(.022, .016, .16, 10), PROP.dark, 0, 1.6, .48, g); h.rotation.x = .9; mk(new THREE.SphereGeometry(.034, 10, 8), PROP.chrome, 0, 1.65, .42, g); return g; }

/* ---------- the band ---------- */
const BUILT = {}; let bpm = 120, clock = 0, internalT = 0, lastBeat = -1, pulse = 0, downbeat = 0, audio = null, actx = null, dest = null, ready = false;
const slots = [
  { who: 'Ode', role: 'lead', move: 'sing', prop: 'mic', mic: false },
  { who: 'Sable', role: 'drums', move: 'drums', prop: 'own', mic: false },
  { who: 'Pell', role: 'off', move: 'keys', prop: 'own', mic: false }
];
async function built(who) { if (!BUILT[who]) BUILT[who] = await buildCharacter(PEOPLE.find(p => p[0] === who)[1], m => { const el = $('msg'); if (el) el.textContent = `${who}: ${m}`; }); return BUILT[who]; }
function dropActor(s) { const a = s.a; if (!a) return; scene.remove(a.group); a.echo.forEach(e => scene.remove(e.g)); if (a.trail && a.trail.m) scene.remove(a.trail.m); s.a = null; }
function dropProps(s) { for (const k of ['kit', 'keys', 'mic']) if (s[k]) { scene.remove(s[k]); s[k] = null; } }
function place() { // where everybody stands follows from who is doing what
  const leads = slots.filter(s => s.role === 'lead' && s.a), grooves = slots.filter(s => s.role === 'groove' && s.a);
  leads.forEach((s, i) => { s.x = (i - (leads.length - 1) / 2) * 2.2; s.z = 1.2; s.yaw = 0; });
  grooves.forEach((s, i) => { s.x = (i % 2 ? 1 : -1) * (2.7 + Math.floor(i / 2) * 1.4); s.z = .7; s.yaw = (i % 2 ? -1 : 1) * .25; });
  let dn = 0, kn = 0; for (const s of slots) if (s.a && s.role === 'drums') { s.x = -2.6 + dn++ * 5.2; s.z = -1.9; s.yaw = .3 * (s.x < 0 ? 1 : -1); } else if (s.a && s.role === 'keys') { s.x = 2.8 - kn++ * 5.6; s.z = -1.5; s.yaw = -.3 * (s.x > 0 ? 1 : -1); }
  for (const s of slots) { if (!s.a) continue; const a = s.a; a.x = s.x; a.z = s.z; a.yaw = s.yaw; a.sink = -.32; // standing on the riser
    dropProps(s);
    if (s.role === 'drums') { s.kit = drumKit(); s.kit.position.set(s.x, .32, s.z); s.kit.rotation.y = s.yaw; }
    if (s.role === 'keys') { s.keys = keyStand(); s.keys.position.set(s.x, .32, s.z); s.keys.rotation.y = s.yaw; }
    if (s.role === 'lead' && s.mic) { s.mic = micStand(); s.mic.position.set(s.x, 0, s.z); s.mic.rotation.y = s.yaw; } }
}
function startMove(s, fade = .25) {
  const a = s.a; if (!a) return; a.stopMoves(fade); const c = CLIPS[s.move]; if (!c) return;
  if (c.loop) a.perform(s.move, bpm, clock, fade); else a.play(s.move, { fade: .3 });
}
async function setWho(i, who) {
  const s = slots[i]; s.who = who; dropActor(s); dropProps(s); if (s.role === 'off') { place(); return; }
  const b = await built(who); if (s.who !== who) return; const a = new Actor(b, scene); s.a = a; a.echoAmt = 0;
  holdProp(s);
  place(); startMove(s, .01);
}
function setRole(i, role) { const s = slots[i]; const was = s.role; s.role = role; const ok = movesFor(role); if (!ok.includes(s.move)) s.move = ok[0];
  if (role === 'off') { dropActor(s); dropProps(s); place(); } else if (was === 'off' || !s.a) setWho(i, s.who); else { place(); startMove(s); } renderSlots(); }
function renderSlots() {
  $('slots').innerHTML = slots.map((s, i) => `<div class="slot"><div class="r"><select data-k="who" data-i="${i}">${PEOPLE.map(p => `<option${p[0] === s.who ? ' selected' : ''}>${p[0]}</option>`).join('')}</select>
    <select data-k="role" data-i="${i}">${Object.entries(ROLES).map(([k, n]) => `<option value="${k}"${k === s.role ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="r" style="grid-template-columns:1fr"><select data-k="move" data-i="${i}"${s.role === 'off' ? ' disabled' : ''}>${movesFor(s.role).map(k => `<option value="${k}"${k === s.move ? ' selected' : ''}>${NAMES[k] || k}</option>`).join('')}</select></div>
    <div class="r" style="grid-template-columns:auto 1fr"><label>In hand</label><select data-k="prop" data-i="${i}">${PROPS(s).map(([k, n]) => `<option value="${k}"${k === s.prop ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="row">${s.role === 'lead' ? `<button data-k="mic" data-i="${i}" class="${s.mic ? 'on' : ''}">Mic stand</button>` : ''}<button data-k="close" data-i="${i}">Close-up</button></div></div>`).join('');
  $('slots').querySelectorAll('select').forEach(el => el.onchange = () => { const i = +el.dataset.i, s = slots[i], k = el.dataset.k;
    if (k === 'prop') { s.prop = el.value; holdProp(s); }
    else if (k === 'who') { const was = s.who; s.who = el.value; if (!PROPS(s).some(p => p[0] === s.prop)) s.prop = PROPS(s)[0][0]; setWho(i, el.value); } else if (k === 'role') setRole(i, el.value); else { s.move = el.value; startMove(s); } renderSlots(); });
  $('slots').querySelectorAll('button').forEach(el => el.onclick = () => { const i = +el.dataset.i, s = slots[i], k = el.dataset.k;
    if (k === 'mic') { s.mic = !s.mic; place(); }
    else if (k === 'close') { focus = i; setShot('close'); }
    renderSlots(); });
}

/* ---------- tempo and the song ---------- */
const taps = [];
$('bpm').onchange = () => { bpm = Math.max(50, Math.min(220, +$('bpm').value || 120)); $('bpm').value = bpm; for (const s of slots) if (s.a) s.a.setTempo(bpm); };
$('tap').onclick = () => { const t = performance.now() / 1000; if (taps.length && t - taps[taps.length - 1] > 2) taps.length = 0; taps.push(t); if (taps.length > 6) taps.shift();
  if (taps.length >= 3) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); bpm = Math.round(60 / d); $('bpm').value = bpm; for (const s of slots) if (s.a) s.a.setTempo(bpm); }
  if (!playing()) { const bl = 60 / bpm; internalT = Math.round(internalT / bl) * bl; } };
$('sync').onclick = () => { internalT = 0; if (audio) audio.currentTime = Math.max(0, +$('off').value || 0); lastBeat = -1; for (const s of slots) startMove(s, .05); };
const playing = () => audio && !audio.paused;
$('file').onchange = e => { const f = e.target.files[0]; if (!f) return; if (audio) { audio.pause(); URL.revokeObjectURL(audio.src); }
  audio = new Audio(URL.createObjectURL(f)); audio.loop = false; $('playS').disabled = false; $('playS').textContent = 'Play';
  try { actx = actx || new AudioContext(); const src = actx.createMediaElementSource(audio); src.connect(actx.destination); dest = dest || actx.createMediaStreamDestination(); src.connect(dest); } catch (err) { console.warn(err); }
  audio.onended = () => { $('playS').textContent = 'Play'; }; };
$('playS').onclick = () => { if (!audio) return; if (actx && actx.state === 'suspended') actx.resume(); if (audio.paused) { audio.play(); $('playS').textContent = 'Pause'; } else { audio.pause(); $('playS').textContent = 'Play'; } };

/* ---------- shots ---------- */
const SHOTS = { wide: 'Wide', front: 'Front', close: 'Close-up', low: 'Low', side: 'Side', top: 'Above', iso: 'Game view', orbit: 'Orbit', drums: 'On drums' };
let shot = 'wide', shotT = 0, focus = 0, lastCutBar = -1;
function setShot(k) { shot = k; shotT = 0; document.querySelectorAll('#shots button').forEach(b => b.classList.toggle('on', b.dataset.s === k)); }
$('shots').innerHTML = Object.entries(SHOTS).map(([k, n]) => `<button data-s="${k}">${n}</button>`).join(''); document.querySelectorAll('#shots button').forEach(b => b.onclick = () => { lastCutBar = Math.floor(clock / (60 / bpm) / 4); setShot(b.dataset.s); });
const v3 = new THREE.Vector3(), look = new THREE.Vector3(), camP = new THREE.Vector3(0, 3, 11), camL = new THREE.Vector3(0, 1.3, 0);
function headOf(s) { const a = s && s.a; if (!a) return v3.set(0, 1.6, 0); const b = a.rig.by ? a.rig.by.head : null; if (b && b.getWorldPosition) return b.getWorldPosition(v3); return v3.set(a.x, 1.55 + .32, a.z); }
function shotFrame(dt) {
  shotT += dt; const dr = +$('drift').value, t = shotT, live = slots.filter(s => s.a); let fov = 32;
  const fs = slots[focus] && slots[focus].a ? slots[focus] : live[0];
  if (shot === 'wide') { camP.set(Math.sin(t * .1) * 1.2 * dr, 3.1, 11.5 - t * .12 * dr); camL.set(0, 1.4, -.5); }
  else if (shot === 'front') { camP.set(Math.sin(t * .15) * .8 * dr, 1.7, 7 - t * .1 * dr); camL.set(0, 1.45, 0); fov = 30; }
  else if (shot === 'close') { const h = headOf(fs).clone(), a = fs ? fs.a : null, yw = a ? a.yaw : 0; camP.set(h.x + Math.sin(yw + .35 + Math.sin(t * .3) * .1 * dr) * 2.4, h.y - .05, h.z + Math.cos(yw + .35) * 2.4); camL.copy(h).y -= .12; fov = 24; }
  else if (shot === 'low') { camP.set(1.6 + Math.sin(t * .2) * .5 * dr, .55, 5.2); camL.set(0, 1.9, 0); fov = 44; }
  else if (shot === 'side') { camP.set(8.5, 2.1 + Math.sin(t * .2) * .3 * dr, 1.5 - t * .15 * dr); camL.set(0, 1.3, -.2); }
  else if (shot === 'top') { camP.set(0, 10.5, 3.5); camL.set(0, 0, -.2); fov = 38; }
  else if (shot === 'iso') { camP.set(14, 15.5, 14); camL.set(0, .9, -.3); fov = 14; }
  else if (shot === 'orbit') { const an = t * .18 + .4; camP.set(Math.sin(an) * 8.5, 2.4, Math.cos(an) * 8.5); camL.set(0, 1.3, -.4); }
  else if (shot === 'drums') { const d = live.find(s => s.role === 'drums') || fs, h = headOf(d).clone(); camP.set(h.x + 1.3, h.y + 1.25, h.z + 2.1); camL.set(h.x, h.y - .5, h.z + .25); fov = 34; }
  if (cam.aspect < 1.5) { const wide = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.5 / cam.aspect) * 180 / Math.PI; fov = Math.min(70, fov + (wide - fov) * .8); } // tall screens and vertical video see the same width of stage
  // keep the band clear of the panel: on a phone it sits at the bottom, on a wider screen down the left
  const open = !document.body.classList.contains('clean'), W = innerWidth, H = innerHeight, ox = open && W > 640 ? -150 : 0, oy = open && W <= 640 ? H * .23 : 0;
  if (ox !== cam.__ox || oy !== cam.__oy) { cam.__ox = ox; cam.__oy = oy; if (ox || oy) cam.setViewOffset(W, H, ox, oy, W, H); else cam.clearViewOffset(); }
  const k = shotT < .05 ? 1 : Math.min(1, dt * 6); cam.position.lerp(camP, k); look.lerp(camL, k); cam.lookAt(look); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  G.uView && G.uView.value.copy(cam.position).sub(look).normalize();
}

/* ---------- lights ---------- */
const LOOKS = { static: ['Static', 0x3fd6c8, 0xa24cff], ember: ['Ember', 0xff8a3a, 0xc23a2a], white: ['White', 0xf0ece0, 0x8aa0c0], hush: ['Hush', 0xd8d4e8, 0x5a5480], kiln: ['Kiln', 0xff5a2a, 0x3fd6c8], night: ['Night', 0x3a5aff, 0x1a1a3a] };
let lookK = 'static';
$('looks').innerHTML = Object.entries(LOOKS).map(([k, L]) => `<button data-l="${k}">${L[0]}</button>`).join('');
const setLook = k => { lookK = k; document.querySelectorAll('#looks button').forEach(b => b.classList.toggle('on', b.dataset.l === k)); };
document.querySelectorAll('#looks button').forEach(b => b.onclick = () => setLook(b.dataset.l)); setLook('static');
for (const id of ['pulse', 'beams', 'haze']) $(id).onclick = () => $(id).classList.toggle('on');
const cA = new THREE.Color(), cB = new THREE.Color(), cT = new THREE.Color();
function lightFrame(dt) {
  const L = LOOKS[lookK]; cA.setHex(L[1]); cB.setHex(L[2]); const pu = $('pulse').classList.contains('on') ? pulse : 0, bl = 60 / bpm, ph = clock / bl;
  G.uSunCol.value.setRGB(.16, .16, .19); G.uSky.value.setRGB(.035, .035, .05); G.uGnd.value.setRGB(.02, .02, .025);
  // eight lamps: a coloured back light over each performer, a key light from the front, and two side washes
  const live = slots.filter(s => s.a); let n = 0; const P = G.uLP.value, C = G.uLC.value;
  const put = (x, y, z, r, col, k) => { if (n >= 8) return; P[n].set(x, y, z, r); C[n].set(col.r * k, col.g * k, col.b * k); n++; };
  live.forEach((s, i) => put(s.x, 3.6, s.z - 1.6, 6, i % 2 ? cB : cA, 2.6 + pu * 2.2 + downbeat * 1.5));
  put(0, 3.4, 6.5, 12, cT.setRGB(.95, .9, .82), 1.25);
  put(-6, 2.5, 1, 9, cB, 1.2 + pu * .8); put(6, 2.5, 1, 9, cA, 1.2 + pu * .8);
  const torch = live.find(s => s.who === 'Ode' && s.prop === 'torch'); if (torch) { const tip = torch.a.mesh.tip; if (tip && tip.getWorldPosition) tip.getWorldPosition(v3); else v3.set(torch.a.x, 1.6, torch.a.z); put(v3.x, v3.y, v3.z, 3.2, cT.setRGB(.3, 1, .9), 1.6 + Math.sin(clock * 23) * .15); }
  for (; n < 8; n++) P[n].w = 0;
  const on = $('beams').classList.contains('on');
  for (const b of beams) { b.g.visible = b.pool.visible = on; if (!on) continue; const sw = Math.sin(ph * Math.PI / 2 + b.i * .9) * .38, sw2 = Math.cos(ph * Math.PI / 4 + b.i) * .22;
    b.g.rotation.set(.25 + sw2, 0, sw); b.m.material.color.copy(b.i % 2 ? cB : cA); b.m.material.opacity = .05 + pu * .06 + downbeat * .04;
    v3.set(0, -7, 0).applyEuler(b.g.rotation).add(b.g.position); b.pool.position.set(v3.x, .35, v3.z); b.pool.material.color.copy(b.m.material.color); b.pool.material.opacity = .1 + pu * .12; }
  const hz = $('haze').classList.contains('on'); hazes.forEach((m, i) => { m.visible = hz; m.material.color.copy(i % 2 ? cB : cA); m.material.opacity = .045 + pu * .02; m.position.x = Math.sin(clock * .07 + i * 2) * 1.5; });
  const beatI = Math.floor(ph); bulbs.forEach((b, i) => { b.material.opacity = ((i + beatI) % 4 === 0 ? .95 : .25) * (.6 + pu * .4); });
  mark.children.forEach(m => m.material.color.copy(cA)); mark.children.forEach(m => m.material.opacity = .55 + pu * .35 + downbeat * .1);
}

/* ---------- the clock, and keeping everyone on it ---------- */
function tick(dt) {
  if (playing()) clock = audio.currentTime - (+$('off').value || 0); else { internalT += dt; clock = internalT; }
  const bl = 60 / bpm, beat = Math.floor(clock / bl);
  if (beat !== lastBeat) { lastBeat = beat; pulse = 1; const one = ((beat % 4) + 4) % 4 === 0; downbeat = one ? 1 : 0; $('dot').className = one ? 'one' : 'hit'; setTimeout(() => $('dot').className = '', 90);
    const bar = Math.floor(beat / 4), every = +$('cut').value; if (one && every && bar - lastCutBar >= every && bar >= 0) { lastCutBar = bar; const ks = Object.keys(SHOTS).filter(k => k !== shot && k !== 'orbit' && (k !== 'drums' || slots.some(s => s.a && s.role === 'drums'))); const live = slots.map((s, i) => s.a ? i : -1).filter(i => i >= 0); focus = live[Math.floor(Math.random() * live.length)] ?? 0; setShot(ks[Math.floor(Math.random() * ks.length)]); } }
  pulse = Math.max(0, pulse - dt * 5); downbeat = Math.max(0, downbeat - dt * 3);
  $('beatN').textContent = `${Math.floor(Math.max(0, beat) / 4) + 1}.${((Math.max(0, beat) % 4) + 1)}`;
  G.uTime.value = clock;
  for (const s of slots) { const a = s.a; if (!a) continue; a.vx = a.vz = 0;
    for (const sl of a.slots) if (sl.c.loop && !sl.out) { const len = sl.c.dur / sl.sp; sl.t = (((clock % len) + len) % len) * sl.sp - dt * sl.sp; } // locked to the clock, not to the frame rate
    a.update(dt, clock); a.yaw = s.yaw; }
  lightFrame(dt); shotFrame(dt);
}
let t0 = performance.now();
function frame(now) { const dt = Math.min(.05, (now - t0) / 1000); t0 = now; tick(dt); renderer.render(scene, cam); requestAnimationFrame(frame); }

/* ---------- frame and record ---------- */
$('clean').onclick = () => document.body.classList.add('clean'); $('show').onclick = () => document.body.classList.remove('clean');
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const k = e.key.toLowerCase();
  if (k === 'h') document.body.classList.toggle('clean'); if (k === ' ') { $('tap').click(); e.preventDefault(); } const i = Object.keys(SHOTS).indexOf(shot); if (k >= '1' && k <= '9') { const ks = Object.keys(SHOTS); if (ks[+k - 1]) setShot(ks[+k - 1]); } });
let rec = null, chunks = [];
$('rec').onclick = () => {
  if (rec) { rec.stop(); return; }
  try {
    const vs = cv.captureStream(30), tr = [...vs.getVideoTracks(), ...(dest && playing() ? dest.stream.getAudioTracks() : [])];
    const type = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    rec = new MediaRecorder(new MediaStream(tr), type ? { mimeType: type, videoBitsPerSecond: 8e6 } : undefined); chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => { const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' }), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = `unquiet-stage-${Date.now()}.${(rec.mimeType || '').includes('mp4') ? 'mp4' : 'webm'}`;
      $('recNote').innerHTML = `Recorded ${(blob.size / 1e6).toFixed(1)} MB. <a href="${url}" download="${a.download}" style="color:#3fd6c8">Save the video</a>`; try { a.click(); } catch (err) { } rec = null; $('rec').textContent = 'Record'; $('rec').classList.remove('on'); };
    rec.start(500); $('rec').textContent = 'Stop recording'; $('rec').classList.add('on');
  } catch (err) { $('recNote').textContent = 'Recording is not available here: ' + err.message + '. Use screen recording instead.'; rec = null; }
};

/* ---------- start ---------- */
(async () => {
  const want = [...new Set(slots.filter(s => s.role !== 'off').map(s => s.who))];
  for (let i = 0; i < want.length; i++) { await built(want[i]); $('bar').firstChild.style.width = (i + 1) / want.length * 100 + '%'; }
  for (let i = 0; i < slots.length; i++) if (slots[i].role !== 'off') await setWho(i, slots[i].who);
  renderSlots(); setShot('wide'); $('load').remove(); ready = true;
  window.__stage = { CL: CLIPS, slots, setWho, setRole, setShot, setLook, tick: dt => { tick(dt); renderer.render(scene, cam); }, set bpm(v) { bpm = v; for (const s of slots) if (s.a) s.a.setTempo(v); }, get clock() { return clock; }, setMove: (i, m) => { slots[i].move = m; startMove(slots[i], .01); renderSlots(); }, stopRAF: () => { stop = true; }, ready: true };
  requestAnimationFrame(function loop(n) { if (stop) return; frame(n); requestAnimationFrame(loop); });
})().catch(e => { $('msg').textContent = 'Could not set up the stage: ' + e.message; console.error(e); });
let stop = false;
