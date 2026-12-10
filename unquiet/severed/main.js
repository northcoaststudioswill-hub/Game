// Severed Identity lab: the cast of Unquiet on a Halcyon plaza, under an isometric camera.
import * as THREE from './three.module.min.js';
import { buildCharacter, clamp } from './si-build.js';
import { G, surfMat } from './si-mat.js';
import { Actor } from './si-anim.js';
import { CAST as CAST0, VELL, MERETH, CORRA, ISMAY, AUREL, STILLED, BELLWARDEN } from './cast.js';
// ?all adds the rest of Halcyon (the two district Cantors, a Stilled, a Bellwarden) to the line-up
const CAST = /[?&]all\b/.test(location.search) ? [...CAST0, VELL, MERETH, CORRA, ISMAY, AUREL, STILLED, BELLWARDEN] : CAST0;

const $ = id => document.getElementById(id), cv = $('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setClearColor(0x0a0b09); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const ISO = new THREE.Vector3(1, 1.12, 1).normalize();
let zoom = 2.7, zoomT = 2.7, portrait = false; const tgt = new THREE.Vector3(0, 1, 0), dir = ISO.clone();
function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight, false); }
addEventListener('resize', resize); resize();

// the plaza: concrete floor, two walls, pillars. One material, so torchlight and grain reach everything.
const envU = { uControl: { value: -1 }, uSeize: { value: 0 }, uDesat: { value: 0 } }, envMat = surfMat(envU, [.32, .32, .31]);
function env(geo, x, y, z) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 4).fill(1), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { f[i * 4 + 1] = 7; f[i * 4 + 2] = 9; }
  geo.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(f, 4));
  const m = new THREE.Mesh(geo, envMat); m.renderOrder = -2; m.position.set(x, y, z); scene.add(m); return m;
}
env(new THREE.PlaneGeometry(60, 60), 0, 0, 0).rotation.x = -Math.PI / 2;
env(new THREE.BoxGeometry(30, 5, 1), 2, 2.5, -9); env(new THREE.BoxGeometry(1, 5, 30), -9, 2.5, 2);
for (const [x, z] of [[-5, -5], [5.5, -5.5], [-5.5, 5.5]]) env(new THREE.CylinderGeometry(.5, .56, 4.4, 14), x, 2.2, z);

const actors = []; let sel = 0, t0 = performance.now(), time = 0, impact = 0, spin = false;
const keys = {}; let jx = 0, jy = 0, joy = null, seizeHold = 0;

(async () => {
  for (let i = 0; i < CAST.length; i++) {
    const built = await buildCharacter(CAST[i], m => { $('msg').textContent = m; });
    const a = new Actor(built, scene), ang = (i / (CAST.length - 1) - .5) * 2.3;
    a.x = Math.sin(ang) * 3.1; a.z = -Math.cos(ang) * 3.1 + 1.6; a.yaw = Math.atan2(-a.x, 2.6 - a.z);
    a.onHit = () => { impact = .085; }; actors.push(a);
    $('bar').firstChild.style.width = (i + 1) / CAST.length * 100 + '%';
    const bt = document.createElement('button'); bt.textContent = CAST[i].name; bt.onclick = () => pick(i); $('cast').appendChild(bt);
  }
  pick(0); $('load').remove();
  window.__si = { play: (n, o) => actors[sel].play(n, o), actors, pick, G, setPortrait: v => { portrait = v; }, setZoom: v => { zoomT = v; }, ready: true };
  requestAnimationFrame(frame);
})().catch(e => { $('msg').textContent = 'Could not build the characters: ' + e.message; console.error(e); });

function pick(i) {
  sel = i; [...$('cast').children].forEach((b, k) => b.classList.toggle('on', k === i)); const a = actors[i];
  $('sControl').value = a.control; $('sSeize').value = 0; $('sEcho').value = a.echoAmt;
  document.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', a.layers[b.dataset.l]));
}
document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const a = actors[sel]; a.layers[b.dataset.l] = !a.layers[b.dataset.l]; b.classList.toggle('on', a.layers[b.dataset.l]); });
$('sControl').oninput = e => actors[sel].control = +e.target.value; $('sEcho').oninput = e => actors[sel].echoAmt = +e.target.value;
$('sGrain').oninput = e => G.uGrain.value = +e.target.value; $('tog').onclick = () => $('panel').classList.toggle('shut');
$('cam').onclick = () => { portrait = !portrait; $('cam').classList.toggle('on', portrait); };
$('spin').onclick = () => { spin = !spin; $('spin').classList.toggle('on', spin); };
const hold = (el, dn, up) => { el.addEventListener('pointerdown', e => { e.preventDefault(); dn(); }); if (up) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, up); };
hold($('bDash'), () => actors[sel].dash()); let combo = 0; hold($('bHit'), () => actors[sel].strike(combo++)); hold($('bSeize'), () => seizeHold = 1, () => seizeHold = 0);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = 1; if (!actors.length) return;
  if (k === ' ') { actors[sel].dash(); e.preventDefault(); } if (k === 'j') actors[sel].strike(combo++); if (k === 'p') $('cam').click();
  if (k >= '1' && k <= '6' && actors[+k - 1]) pick(+k - 1);
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
cv.addEventListener('pointerdown', e => { if (!joy) joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY }; });
cv.addEventListener('pointermove', e => {
  if (!joy || e.pointerId !== joy.id) return; const dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, m = Math.hypot(dx, dy), R = 60;
  if (m > R) { joy.ox = e.clientX - dx / m * R; joy.oy = e.clientY - dy / m * R; } jx = (e.clientX - joy.ox) / R; jy = (e.clientY - joy.oy) / R;
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (joy && e.pointerId === joy.id) { joy = null; jx = jy = 0; } });
cv.addEventListener('wheel', e => { zoomT = clamp(zoomT * (e.deltaY > 0 ? 1.12 : .89), .5, 6); }, { passive: true });

function frame(now) {
  const dt = Math.min(.05, (now - t0) / 1000); t0 = now; time += dt; G.uTime.value = time;
  let vx = jx, vy = jy; if (keys.a || keys.arrowleft) vx -= 1; if (keys.d || keys.arrowright) vx += 1; if (keys.w || keys.arrowup) vy -= 1; if (keys.s || keys.arrowdown) vy += 1;
  const m = Math.hypot(vx, vy), me = actors[sel];
  actors.forEach((a, i) => {
    if (i === sel) {
      if (a.dashT <= 0) {
        if (m > .15) { const sp = a.P.walk * (keys.shift ? 1.9 : 1.15) * Math.min(1, m) / m; a.vx = (vx + vy) * .7071 * sp; a.vz = (vy - vx) * .7071 * sp; }
        else a.vx = a.vz = 0;
      }
      const sT = Math.max(+$('sSeize').value, seizeHold, keys.k ? 1 : 0); a.seize += (sT - a.seize) * Math.min(1, dt * (sT > a.seize ? 5 : 2.5));
      if (spin) a.yaw += dt * .9;
    } else { a.vx = a.vz = 0; a.seize *= 1 - Math.min(1, dt * 2); }
    a.update(dt, time);
  });
  impact -= dt; G.uImpact.value = impact > 0 ? 1 : 0; renderer.setClearColor(impact > 0 ? 0xe8e4d8 : 0x0a0b09);
  if (portrait) { const fa = me.yaw + .45; dir.lerp(new THREE.Vector3(Math.sin(fa), .1, Math.cos(fa)).normalize(), .08).normalize(); tgt.lerp(new THREE.Vector3(me.x, me.K.hc.y - .12, me.z), .12); zoomT = Math.min(zoomT, .62); }
  else { dir.lerp(ISO, .08).normalize(); tgt.lerp(new THREE.Vector3(me.x, .95, me.z), .1); if (zoomT < 1.2) zoomT = 2.7; }
  zoom += (zoomT - zoom) * .1; const asp = innerWidth / innerHeight, zh = asp < 1 ? zoom / Math.max(asp, .55) * .62 : zoom;
  cam.left = -zh * asp; cam.right = zh * asp; cam.top = zh; cam.bottom = -zh; cam.updateProjectionMatrix();
  cam.position.copy(tgt).addScaledVector(dir, 40); cam.lookAt(tgt); G.uView.value.copy(dir);
  renderer.render(scene, cam); requestAnimationFrame(frame);
}
