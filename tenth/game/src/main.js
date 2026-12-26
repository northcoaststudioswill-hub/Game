// LIGHTFOOT. Boot, modules, clock (Juno). A module whose file is not there yet is skipped: nobody waits for anybody.
import * as THREE from 'three';
import { createFoot, T } from './foot.js'; import { height, what, valley } from './hill.js';
const q = new URLSearchParams(location.search), TEST = q.has('test'), L = new Map(), G = window.G = { THREE, TEST, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(58, 1, .1, 1200), errors: [], systems: [], quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), time: { t: 0, real: 0, scale: 1 }, state: 'run', R: 12, hill: { height, h: height, what, valley },
  events: { on(n, f) { (L.get(n) || L.set(n, []).get(n)).push(f); }, emit(n, d) { for (const f of L.get(n) || []) try { f(d); } catch (e) { console.error(e); } } } };
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason))); const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
G.run = createFoot(height); G.run.reset(valley(20), 20, Math.atan2(valley(0) - valley(20), 20));
const MODULES = ['input', 'ground', 'runner', 'fire', 'answer', 'beacon', 'look', 'lens', 'sound', 'ui'];
async function boot() {
  const R = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: G.quality !== 'low', powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, G.quality === 'low' ? 1 : G.quality === 'medium' ? 1.35 : 2)); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  for (const k of MODULES) { try { const u = new URL('./' + k + '.js', import.meta.url), r = await fetch(u, { method: 'HEAD' }); if (!r.ok) continue; const s = await (await import(u)).default(G); if (!s) continue; s.name = k; G[k] = s; G.systems.push(s); } catch (e) { console.error(k, e); } }
  for (const s of G.systems) if (typeof s.ready === 'function') try { s.ready(); } catch (e) { console.error(s.name, e); } size(); addEventListener('resize', size); G.booted = true; if (!TEST) requestAnimationFrame(loop);
}
function size() { const w = innerWidth, h = innerHeight; G.renderer.setSize(w, h, false); G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) s.resize?.(w, h); }
let rest = 0; const I = { x: 0, z: 0, a: false };
function advance(real) { const C = G.time, F = G.run; C.real += real; G.input.frame(real); const dt = G.state === 'run' ? real * C.scale : 0; rest += dt;
  const s = G.input.stick, y = G.lensDir ?? G.lens?.dir ?? Math.atan2(G.camera.matrixWorld.elements[8] * -1, G.camera.matrixWorld.elements[10]), c = Math.cos(y), k = Math.sin(y); I.x = s.x * c + s.y * k; I.z = s.x * k - s.y * c; I.a = G.input.foot.down;
  while (rest >= T.dt - 1e-9) { rest -= T.dt; C.t += T.dt; F.step(I); for (const m of G.systems) if (m !== G.input) m.step?.(T.dt); while (F.ev.length) { const e = F.ev.shift(); if (e.n === 'step' || e.n === 'push') { e.what = what(e.x, e.z, Math.abs(e.slope || 0), e.y); } G.events.emit(e.n, e); G.events.emit('any', e); } }
  G.R = 8 + 100 * F.fire ** 1.6; for (const m of G.systems) if (m !== G.input) m.frame?.(dt, real); G.input.endFrame(); }
let last = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { advance(dt); G.renderer.render(G.scene, G.camera); } catch (e) { console.error(e); } }
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.input.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) return i / fps; } G.input.override(null); return sec; }, draw() { G.renderer.render(G.scene, G.camera); } };
boot().catch(e => console.error('boot failed', e));
