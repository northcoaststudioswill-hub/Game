// Boot, module list, frame loop. The hill.
import * as THREE from 'three';
import { createEvents } from './core/events.js';
import { createSave } from './core/save.js';
const q = new URLSearchParams(location.search), TEST = q.has('test');
const G = window.G = {
  THREE, TEST, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'),
  scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(58, 1, .25, 9000), events: createEvents(), save: createSave(),
  time: { t: 0, real: 0, scale: 1, freeze: 0, dt: 0 }, systems: [], errors: [], game: { state: 'play', set(s) { if (s === this.state) return; const from = this.state; this.state = s; G.events.emit('state', { state: s, from }); } },
  quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), hitstop(s) { G.time.freeze = Math.max(G.time.freeze, s); },
};
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason)));
const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
const MODULES = [['input', './hands/input.js'], ['world', './world/index.js'], ['day', './world/day.js'], ['hill', './hill/body.js'], ['things', './hill/things.js'], ['title', './ui/title.js'], ['green', './world/green.js'], ['folk', './world/folk.js'], ['ground', './eye/ground.js'], ['walls', './hill/walls.js'], ['eye', './eye/camera.js'], ['sea', './world/sea.js'], ['face', './eye/face.js'], ['sound', './sound/index.js'], ['ui', './ui/index.js']];
async function boot() {
  for (const [key, url] of MODULES) { const sys = await (await import(url)).default(G); sys.name = key; G[key] = sys; G.systems.push(sys); }
  for (const s of G.systems) s.ready?.();
  resize(); addEventListener('resize', resize); G.booted = true; G.events.emit('boot', {}); document.getElementById('boot')?.remove(); if (!TEST) requestAnimationFrame(loop);
}
function resize() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); G.ground.resize?.(w, h); G.ui.resize?.(w, h); }
const SUB = 1 / 120;
function advance(real) {
  const T = G.time; T.real += real; G.input.frame(real); let dt = G.game.state === 'paused' ? 0 : real; if (T.freeze > 0) { T.freeze -= real; dt = 0; } dt *= T.scale; T.dt = dt;
  if (dt > 0) { const n = Math.max(1, Math.ceil(dt / SUB - 1e-6)), h = dt / n; for (let i = 0; i < n; i++) { T.t += h; for (const s of G.systems) if (s !== G.input) s.step?.(h); } }
  for (const s of G.systems) if (s !== G.input) s.frame?.(dt, real); G.input.endFrame();
}
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && G.title?.on) G.title.wake(); });   // a tap wakes him, too, not only a push
let last = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { advance(dt); G.ground.draw(); } catch (e) { console.error(e); } }
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.input.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) return i / fps; } G.input.override(null); return sec; }, draw() { G.ground.draw(); } };
boot().catch(e => { console.error('boot failed', e); document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 0 20px;text-align:center;color:#fff;font:16px sans-serif">The Hill could not start on this device. WebGL 2 is needed.</p>'); });
