// Boot and the loop (Dov). The run is plain numbers at a fixed step from a seed (run/run.js, Juno); everything else only looks at it and listens.
import * as THREE from 'three';
import { createEvents } from './events.js';
import { createHands } from './hands/hands.js';
import * as land from './run/land.js';
import { createRun } from './run/run.js';
const q = new URLSearchParams(location.search), TEST = q.has('test'), DT = 1 / 120;
const G = window.G = {
  THREE, TEST, params: q, land, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(58, 1, .2, 9000), events: createEvents(),
  quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), time: { t: 0, real: 0, scale: 1, freeze: 0 }, paused: false, live: false, systems: [], errors: [], seed: +(q.get('seed') || 1),
  begin({ seed = G.seed } = {}) { G.seed = seed; G.run = createRun({ seed, land }); G.S = G.run.S; acc = 0; for (const s of G.systems) s.snap?.(); G.events.emit('begin', { seed }); },
  hitstop(s) { G.time.freeze = Math.max(G.time.freeze, s); },
};
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason)));
const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
// each default-exports create(G) -> {step?(dt) after every slice, frame?(dt, real) once a picture, resize?(w, h), snap?()}. The night also gives draw(). What is not there yet is left out.
const MODULES = [['night', './look/night.js'], ['ground', './look/ground.js'], ['fire', './look/fire.js'], ['runner', './look/runner.js'], ['beacon', './look/beacon.js'], ['eye', './look/eye.js'], ['sound', './sound/index.js'], ['ui', './ui/index.js']];
let acc = 0, last = 0;
async function boot() {
  G.hands = createHands(G); G.begin();
  for (const [k, url] of MODULES) { try { const s = await (await import(url)).default(G); s.name = k; G[k] = s; G.systems.push(s); } catch (e) { if (!/fetch|import|module|not there/i.test(String(e))) console.error(k, e); } }   // not there yet is no fault, broken is
  resize(); addEventListener('resize', resize); for (const s of G.systems) s.snap?.(); advance(0); G.booted = true; G.events.emit('boot', {}); if (!TEST) requestAnimationFrame(loop);
}
function resize() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) s.resize?.(w, h); }
let ov = null, over = false; function advance(real) {
  const T = G.time; T.real += real; G.hands.frame(real); let dt = G.paused ? 0 : real; if (T.freeze > 0) { T.freeze -= real; dt = 0; } dt *= T.scale; acc += dt; let n = 0;
  while (acc >= DT - 1e-7 && n++ < 16) { acc -= DT; T.t += DT; G.run.step(over ? ov : G.hands.input(DT)); for (const e of G.S.ev) G.events.emit(e.e, e); for (const s of G.systems) s.step?.(DT); } if (n >= 16) acc = 0;
  for (const s of G.systems) s.frame?.(dt, real);
}
function loop(now) { requestAnimationFrame(loop); const real = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { advance(real); G.night?.draw(); } catch (e) { console.error(e); } }
// tests: G.test.run(seconds, {x, z, a} or f(t) -> the same; nothing = whoever holds the hands)
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { over = !!input; if (input) ov = typeof input === 'function' ? input(i / fps, G) : input; advance(1 / fps); if (each && each(G) === false) { over = false; return i / fps; } } over = false; return sec; }, draw() { G.night?.draw(); } };
boot().catch(e => { console.error('boot failed', e); document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 0 20px;text-align:center;color:#fff;font:16px sans-serif">Lightfoot could not start on this device. WebGL 2 is needed.</p>'); });
