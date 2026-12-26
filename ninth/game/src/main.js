// Boot, order, frame loop (Moss). A file that is not there yet is skipped, nobody waits for anybody. The world steps at 1/120 s, numbers first, picture after.
import * as THREE from 'three';
const q = new URLSearchParams(location.search), TEST = q.has('test'), L = new Map();
const G = window.G = { THREE, TEST, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(60, 1, .1, 3000), systems: [], errors: [], state: 'play', quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), time: { t: 0, real: 0, scale: 1 },
  events: { on(n, f) { (L.get(n) || L.set(n, new Set()).get(n)).add(f); return () => L.get(n).delete(f); }, emit(n, d) { for (const f of L.get(n) || []) try { f(d); } catch (e) { console.error(e); } } } };
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason))); const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
// key, file, stand-in as long as the file is missing. Default export (G) => { ready?, step?(dt), frame?(dt, real), resize?(w, h) }
const MODULES = [['veil', './view/veil.js'], ['input', './hand/input.js'], ['play', './hand/play.js'], ['herBody', './view/her.js'], ['kin', './kin.js'], ['kinBody', './view/kin.js'], ['look', './look/light.js'], ['ground', './view/ground.js'], ['steady', './view/steady.js'], ['stones', './view/stones.js'], ['steps', './view/steps.js'], ['child', './view/child.js'], ['lens', './view/lens.js'], ['first', './first.js'], ['sea', './sea.js'], ['sound', './sound/index.js'], ['ui', './ui/index.js']];
async function boot() {
  for (const [k, ...files] of MODULES) for (const f of files) { try { const u = new URL(f, import.meta.url), r = await fetch(u, { method: 'HEAD' }); if (!r.ok) continue; const s = await (await import(f)).default(G); if (!s) continue; s.name = k; G[k] = s; G.systems.push(s); break; } catch (e) { console.error(f, e); } }
  for (const s of G.systems) if (typeof s.ready === 'function') try { s.ready(); } catch (e) { console.error(s.name, e); } size(); addEventListener('resize', size); try { advance(STEP); paint(); } catch (e) { console.error(e); } /* one step and one picture before the boot page goes: nobody ever sees the lens where nothing has put it yet */ G.booted = true; G.events.emit('boot', {}); document.getElementById('boot')?.remove(); if (!TEST) requestAnimationFrame(loop);
}
function size() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) s.resize?.(w, h); }
const STEP = 1 / 120; let rest = 0;
function advance(real) { const T = G.time; T.real += real; G.input?.frame(real); const dt = G.state === 'paused' ? 0 : real * T.scale; rest += dt; while (rest >= STEP - 1e-9) { rest -= STEP; T.t += STEP; for (const s of G.systems) if (s !== G.input) s.step?.(STEP); } for (const s of G.systems) if (s !== G.input) s.frame?.(dt, real); if (G.input?.up.down) G.sound?.unlock?.(); G.input?.endFrame(); }
const paint = () => G.draw ? G.draw() : G.ground?.draw?.();
let last = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { advance(dt); paint(); } catch (e) { console.error(e); } }
// tests: G.test.run(seconds, input or t => input)   input = {x, y, up}: stick (y > 0 away from us, downhill) and the one button
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.input.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) return i / fps; } G.input.override(null); return sec; }, draw: paint };
boot().catch(e => console.error('boot failed', e));
