// Boot, module loading and the frame loop. Owned by the Leader.
import * as THREE from 'three';
import { createEvents } from './core/events.js';
import { createTargets } from './core/targets.js';
import { createSave } from './core/save.js';
import { createGame, LEVELS } from './core/game.js';
import createTown from './town/state.js';
import createJourney from './core/journey.js';

const q = new URLSearchParams(location.search), TEST = q.has('test');
const G = window.G = {
  THREE, TEST, LEVELS, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'),
  scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(62, 1, 0.1, 900),
  events: createEvents(), targets: createTargets(), save: createSave(),
  time: { t: 0, real: 0, scale: 1, freeze: 0, dt: 0 },   // t = scaled seconds, freeze = remaining hit-stop seconds
  systems: [], entities: new Set(), spawners: {}, errors: [],
  quality: 'high',
  hitstop(s) { G.time.freeze = Math.max(G.time.freeze, s); },
  addEntity(e) { G.entities.add(e); if (e.object) G.scene.add(e.object); return e; },
  removeEntity(e) { if (!G.entities.delete(e)) return; if (e.object) G.scene.remove(e.object); if (e.target) G.targets.remove(e.target); e.dispose?.(); },
  spawn(def) {
    const f = G.spawners[def.type]; if (!f) { if (!spawnWarn.has(def.type)) { spawnWarn.add(def.type); console.warn('no spawner for', def.type); } return null; }
    const e = f(def, G); return e ? G.addEntity(e) : null;
  },
};
const spawnWarn = new Set();
G.TRY = globalThis.__PAGE === 'moves';   // step one of the long game: three fields (dev/try.js)
addEventListener('error', e => G.errors.push(String(e.message)));
addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason)));
const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };

G.quality = q.get('q') || G.save.data.settings.quality || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high');  // low | medium | high

// Load order = step order. Each module default-exports create(G) and returns a system.
const MODULES = [
  ['art', () => import('./art/index.js')], ['input', () => import('./player/input.js')], ['physics', () => import('./player/physics.js')], ['world', () => import('./world/index.js')],
  ['fx', () => import('./chars/fx.js')], ['ride', () => import('./ride/ride.js')], ['tide', () => import('./tide/tide.js')], ['chars', () => import('./chars/index.js')],
  ['player', () => import('./player/player.js')], ['combat', () => import('./combat/index.js')], ['cam', () => import('./player/camera.js')],
  ['audio', () => import('./audio/index.js')], ['ui', () => import('./ui/index.js')],
];
async function boot() {
  const breathe = () => new Promise(r => setTimeout(r, 0)), tell = (p, what) => { G.events.emit('boot:progress', { p, what }); const el = document.getElementById('bootbar'); if (el) el.style.transform = `scaleX(${p})`; return breathe(); };
  let n = 0;
  for (const [key, load] of MODULES) {
    await tell(.05 + .25 * n++ / MODULES.length, key);
    const mod = await load();
    const sys = await mod.default(G); sys.name = key; G[key] = sys; G.systems.push(sys);
  }
  G.game = createGame(G);
  G.town = createTown(G); G.town.start(); G.systems.push({ name: 'town', frame: dt => G.town.frame(dt) });   // what the town knows (town/state.js)
  if (G.TRY && typeof document.body.append === 'function' && !globalThis.__any) await import('./dev/try.js');
  if (/^(long|town)$/.test(globalThis.__PAGE)) { G.journey = createJourney(G); G.journey.cover(); G.systems.push(G.journey); }   // one game from the start (core/journey.js)
  for (const s of G.systems) s.ready?.();
  resize(); addEventListener('resize', resize);
  await tell(.35, 'world');
  const direct = q.get('level') || (G.TRY ? 'try_hook' : globalThis.__PAGE === 'long' ? null : 'town');
  if (direct) await G.game.startLevel(direct);
  else { await G.game.startLevel('mesas', { keepState: true }); G.game.setState('title'); }
  await tell(.95, 'ready');
  G.booted = true; G.events.emit('boot', {});
  if (!TEST) requestAnimationFrame(frame);
}
function resize() { const w = innerWidth, h = innerHeight; G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); G.art.resize?.(w, h); G.events.emit('resize', { w, h }); }

// One simulated slice. The world runs in title/playing/dead/clear/cutscene/ending; it stops only when paused.
const SUB = 1 / 90;
function advance(dtReal) {
  const T = G.time; T.real += dtReal;
  const running = G.game.state !== 'paused';
  G.input.frame?.(dtReal);
  let dt = running ? dtReal : 0;
  if (T.freeze > 0) { T.freeze -= dtReal; dt = 0; }       // hit-stop: sim holds, camera shake and particles may use dtReal
  dt *= T.scale; T.dt = dt;
  if (dt > 0) {
    const n = Math.max(1, Math.ceil(dt / SUB - 1e-6)), h = dt / n;
    for (let i = 0; i < n; i++) {
      T.t += h; G.game.step(h);
      for (const s of G.systems) if (s !== G.input) s.step?.(h);
      for (const e of G.entities) e.step?.(h);
    }
  }
  for (const s of G.systems) if (s !== G.input) s.frame?.(dt, dtReal);
  for (const e of G.entities) e.frame?.(dt, dtReal);
  G.input.endFrame?.();
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = G.hold ? 1e-4 : Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
  if (G.loading) return;   // a level is being prepared behind the wipe; do not draw half-built scenes
  try { advance(dt); G.art.render(dt); } catch (e) { console.error(e); }
}
// Test hooks: ?test=1 stops the automatic loop; drive with G.test.run(seconds, inputOverrides) then G.test.draw()
G.test = {
  run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.input.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) return i / fps; } G.input.override(null); return sec; },
  draw() { G.art.render(1 / 60); },
};
boot().catch(e => { console.error('boot failed', e); document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 0 20px;text-align:center;color:#fff;font:16px sans-serif">Skytide could not start on this device. WebGL 2 is needed.</p>'); });
