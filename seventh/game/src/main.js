// Boot and the loop (Ada). The sim runs at exactly 1/60 from a seed; the picture only looks at it. Before anybody touches anything the four bots play: that is the title.
import * as THREE from 'three';
import { createEvents } from './events.js';
import { createSim, DT } from './sim/rule.js';
import { createHands } from './hands/hands.js';
import { createSeats } from './hands/seats.js';
const q = new URLSearchParams(location.search), TEST = q.has('test');
const G = window.G = {
  THREE, TEST, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(40, 1, .3, 160), events: createEvents(),
  quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), time: { t: 0, real: 0, scale: 1, freeze: 0 }, paused: false, live: false, keep: 1, systems: [], errors: [], seed: +(q.get('seed') || 0) || 1 + Math.floor(Math.random() * 9999),
  // a new round. live: somebody sits at it; otherwise it is the title
  begin({ seed = G.seed + 1, live = G.live } = {}) { G.seed = seed; G.live = live; G.sim = createSim({ seed, first: (G.rounds = (G.rounds || 0) + (live ? 1 : 0)) <= 1 }); G.S = G.sim.S; G.seats.deal(G.sim, seed); G.time.scale = 1; G.time.freeze = 0; acc = 0; G.eye?.snap?.(); G.events.emit('round', { seed, live }); },
  hitstop(s) { G.time.freeze = Math.max(G.time.freeze, s); },
};
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason)));
const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
// each default-exports create(G) and gives back {step?(dt) after every slice, frame?(dt, real) once a picture, resize?(w, h)}. stage also gives draw()
const MODULES = [['stage', './view/stage.js'], ['eye', './view/eye.js'], ['ui', './view/seatbar.js']], EXTRA = [['sound', './sound/index.js'], ['screens', './view/screens.js']];
let avg = 1 / 60, slow = 0, wait = 2;   // when pictures get long the picture gets coarser (G.keep, read by stage.resize), before a thumb feels it
function ease(real) { avg += (real - avg) * .05; if ((wait -= real) > 0) return; slow = avg > .0235 ? slow + real : Math.max(0, slow - real); if (slow > .8 && G.keep > .5) { G.keep = Math.max(.5, G.keep * .84); slow = 0; wait = .8; G.stage.resize(innerWidth, innerHeight); } }
let acc = 0, last = 0, PACE = null;   // PACE: how fast the sim runs, CLEO's last slow second
async function boot() {
  G.hands = createHands(G); G.seats = createSeats(G); G.begin({ live: false });
  for (const [k, url] of MODULES) { const s = await (await import(url)).default(G); s.name = k; G[k] = s; G.systems.push(s); }
  PACE = (await import('./sim/answers.js').catch(() => ({}))).pace || null;
  for (const [k, url] of EXTRA) { try { const m = await import(url), s = await m.default(G); s.name = k; G[k] = s; G.systems.push(s); } catch (e) { if (!/fetch|import|module/i.test(String(e))) console.error(k, e); } }   // not there yet is no fault, broken is
  G.events.on('seat:take', e => { if (e.first) G.begin({ live: true }); }); G.events.on('seat:leave', e => { if (e.empty) G.begin({ live: false }); });
  resize(); addEventListener('resize', resize); addEventListener('blur', () => { if (G.live && !G.paused && !G.S.over && !TEST) { G.paused = true; G.events.emit('pause', { on: true }); } }); for (const s of G.systems) s.frame?.(0, 1 / 60); G.eye.ready(); G.booted = true; G.events.emit('boot', {}); document.getElementById('boot')?.remove(); if (!TEST) requestAnimationFrame(loop);
}
function resize() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) s.resize?.(w, h); G.eye?.snap?.(); }
function advance(real) {
  const T = G.time; T.real += real; G.hands.frame(real); G.seats.frame(real); let dt = G.paused ? 0 : real; if (T.freeze > 0) { T.freeze -= real; dt = 0; } dt *= T.scale; T.t += dt; acc += dt * (PACE ? PACE(G.S) : 1); let n = 0;
  while (acc >= DT - 1e-7 && n++ < 6) { acc -= DT; G.sim.step(G.seats.inputs()); for (const e of G.S.ev) G.events.emit(e.e, e); for (const s of G.systems) s.step?.(DT); } if (n >= 6) acc = 0;
  for (const s of G.systems) s.frame?.(dt, real);
  if (G.S.over && (!G.live || !G.screens)) { if ((G.idle = (G.idle || 0) + real) > 5) { G.idle = 0; G.begin(); } } else G.idle = 0;   // the title goes round and round
}
function loop(now) { requestAnimationFrame(loop); const real = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; try { ease(real); advance(real); G.stage.draw(); } catch (e) { console.error(e); } }
// tests: G.test.run(seconds, [input of seat 0, ...] or f(t) -> the same; null = whoever sits there)
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.hands.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) return i / fps; } G.hands.override(null); return sec; }, draw() { G.stage.draw(); } };
boot().catch(e => { console.error('boot failed', e); document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 0 20px;text-align:center;color:#fff;font:16px sans-serif">Poke the Bear could not start on this device. WebGL 2 is needed.</p>'); });
