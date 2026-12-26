// Boot, modules, frame loop (Esme). A module whose file is not there yet is skipped: nobody waits for anybody.
import * as THREE from 'three';
import { create, P } from './rule.js';
import { bot } from './bots.js';
const q = new URLSearchParams(location.search), TEST = q.has('test'), L = new Map();
const G = window.G = { THREE, TEST, params: q, P, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(42, 1, .1, 400), errors: [], systems: [], quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'),
  events: { on(n, f) { (L.get(n) || L.set(n, []).get(n)).push(f); }, emit(n, d) { for (const f of L.get(n) || []) try { f(d); } catch (e) { console.error(e); } } }, time: { t: 0, real: 0, scale: 1, freeze: 0 }, seen: 0, inputs: [{}, {}, {}, {}], human: [true, false, false, false], state: 'play' };
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason))); const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
// a new round: at once, nothing is loaded again
G.night = 1; G.fresh = seed => { if (G.S?.over) G.night = G.S.full ? G.night + 1 : G.night; /* a full sack: on to the next street, and it wants more; an empty one: the same night again */ G.seed = seed ?? ((Math.random() * 1e6) | 0) + 1; G.S = create({ seed: G.seed, seats: ['me', 'never', 'coin', 'copy'], night: G.night, round: +(q.get('round') || P.round) }); G.seen = 0; G.time.freeze = 0; G.events.emit('fresh', { S: G.S }); };
// what the rule calls out goes to everybody as an event, once: G.events.on('crash', e => ...)
const call = () => { const E = G.S.ev; while (G.seen < E.length) { const e = E[G.seen++]; G.events.emit(e.n, e); G.events.emit('any', e); } };
const MODULES = [['input', './hand/input.js'], ['stage', './stage.js'], ['town', './town/town.js'], ['street', './town/street.js'], ['folk', './folk/index.js'], ['fallen', './fallen.js'], ['night', './night.js'], ['lens', './town/lens.js'], ['light', './light.js'], ['tape', './tape.js'], ['sound', './sound/index.js'], ['ui', './ui.js']];
async function boot() {
  G.fresh(+(q.get('seed') || 0) || 142);   // the first night is a chosen one: gold at 6 s, somebody lets go, somebody comes home in a pair of drawers
  for (const [k, u] of MODULES) { try { const r = await fetch(new URL(u, import.meta.url), { method: 'HEAD' }); if (!r.ok) continue; const s = await (await import(u)).default(G); if (!s) continue; s.name = k; G[k] = s; G.systems.push(s); } catch (e) { console.error(k, e); } }
  for (const s of G.systems) if (typeof s.ready === 'function') try { s.ready(); } catch (e) { console.error(s.name, e); } size(); addEventListener('resize', size); G.events.emit('fresh', { S: G.S }); G.booted = true; if (!TEST) requestAnimationFrame(loop);
}
function size() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) s.resize?.(w, h); }
let rest = 0, slow = 0; function advance(real) {
  const T = G.time, L = G.S.lad; T.real += real; if (L.lost && !L.down) slow = .28; else slow -= real; T.scale = L.lost || slow > .13 ? .4 : 1;   /* from the instant it is lost until just after the bang the world runs at 0.4 (ECHO) */ G.input?.frame?.(real); let dt = G.state === 'play' ? real * T.scale : 0; if (T.freeze > 0) { T.freeze -= real; dt = 0; } T.dt = dt; rest += dt;
  while (rest >= P.dt - 1e-9) { rest -= P.dt; T.t += P.dt; const S = G.S; S.step(S.seats.map((s, i) => G.over?.[i] || (G.human[i] ? G.inputs[i] : bot(S, s)))); for (const s of G.systems) s.step?.(P.dt); call(); }
  for (const s of G.systems) if (s !== G.input) s.frame?.(dt, real); G.input?.endFrame?.();
}
const paint = () => G.draw ? G.draw() : G.stage?.draw();
let last = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { advance(dt); paint(); } catch (e) { console.error(e); } }
// tests: G.test.run(seconds, input or (t, S) => input for seat 0, or 'bot')
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { const v = typeof input === 'function' ? input(i / fps, G.S) : input; G.over = v === 'bot' ? [bot(G.S, G.S.seats[0])] : v ? [v] : null; advance(1 / fps); if (each && each(G) === false) return i / fps; } G.over = null; return sec; }, draw: paint };
boot().catch(e => { console.error('boot failed', e); });
