// Boot and main loop. Owner: marchetti. A module that is missing or broken is reported and skipped, so the rest still runs.
import * as THREE from 'three';
import { G, W, POI, PLOTS, MY_PLOT, now, dayAt, clamp, on, emit } from './state.js';
import { initInput, updateInput, endInput } from './input.js';
import { OPT, setCanRender } from './options.js';

const canvas = document.getElementById('view');
const renderer = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const scene = G.scene = new THREE.Scene();
G.boat = new THREE.Group(); G.shore = new THREE.Group(); G.boat.name = 'boat'; G.shore.name = 'shore'; scene.add(G.boat, G.shore);   // see PIVOT.md: add to one of these, never to the scene
const view = G.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1600);

const mods = {}, broken = new Set();
function resize() {
  const ratio = Math.min(devicePixelRatio || 1, G.quality ? 1.75 : 1.1);
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  view.aspect = innerWidth / innerHeight; G.fov = view.aspect < 0.8 ? 72 : OPT.fov; view.fov = G.fov; view.updateProjectionMatrix(); try { mods.sky?.resize?.(); } catch (e) { console.error('sky.resize', e); }
}
addEventListener('resize', resize); on('quality', resize);

// Init order. The world stands first, then what is drawn, then what moves, then what reads all of it.
const ORDER = ['save', 'nav', 'actions', 'world', 'sky', 'sea', 'hull', 'stops', 'held', 'models', 'fx', 'post', 'audio', 'combat', 'base', 'player', 'camera', 'enemies', 'bosses', 'guns', 'people', 'bots', 'voyage', 'survive', 'hud', 'keys', 'gamepad', 'options', 'bag', 'interact', 'barks', 'start', 'cull'];
const PLAY = ['voyage', 'actions', 'player', 'enemies', 'people', 'bots', 'bosses', 'guns', 'combat', 'base', 'survive', 'interact'];   // stops on the title
const DRAW = ['world', 'sky', 'sea', 'hull', 'stops', 'held', 'models', 'fx'];                                                           // world.js runs nodes and pieces itself
const LATE = ['camera', 'audio', 'save', 'hud', 'bag', 'keys', 'barks'];

const guard = (name, fn) => { try { fn(); } catch (e) { if (!broken.has(name)) { broken.add(name); console.error(`${name}.js:`, e); } } };

const loaded = await Promise.all(ORDER.map((n) => import(`./${n}.js`).catch((e) => { broken.add(n); console.error(`${n}.js did not load:`, e.message); return {}; })));
ORDER.forEach((n, i) => { mods[n] = loaded[i]; });
const map = await import('./map.js').catch(() => ({}));                          // Whitcomb's map is the truth about places
for (const k in map.POI) POI[k] = { ...POI[k], ...map.POI[k] }; PLOTS.splice(0, PLOTS.length, ...(map.PLOTS || []));
initInput(canvas);
guard('save', () => mods.save.load?.());                                       // may replace W before anything reads it
for (const n of ORDER) if (n !== 'save') guard(n, () => mods[n].init?.());
guard('actions', () => { const p = G.player; p.plot ??= MY_PLOT; p.x = POI.shore.x; p.z = POI.shore.z; p.yaw = POI.shore.yaw || 0; if (mods.camera?.cam) mods.camera.cam.yaw = p.yaw; mods.actions.kit(p); });
guard('save', () => mods.save.init?.());
resize();

// Picture presets are post.js (tull). Low is today's renderer and what everybody starts on; the others are the player's choice.
const NAMES = ['low', 'medium', 'high', 'ultra'], forced = new URLSearchParams(location.search).has('gfx');
setCanRender(() => !!mods.post?.choose && !broken.has('post'));
const applyPreset = () => { if (!forced && mods.post?.choose) guard('post', () => mods.post.choose(NAMES[OPT.preset] || 'low')); resize(); };
const applyVolume = () => guard('audio', () => mods.audio.setVolume?.(OPT.volume));
on('option', ({ key }) => { if (key === 'preset') applyPreset(); if (key === 'fov') resize(); if (key === 'volume') applyVolume(); });
applyPreset(); applyVolume();
import('./links.js').then((l) => l.ready).then(() => guard('enemies', () => mods.enemies.respawnAll?.())).catch(() => {});   // guards and wildlife

let last = performance.now(), slow = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const wall = clamp((ms - last) / 1000, 0, 1), real = Math.min(wall, window.__step || 0.05); last = ms;   // __step: slow test machines may take bigger steps
  let dt = real; if (G.hitstop > 0) { G.hitstop -= real; dt = real * 0.04; }
  G.t += dt; W.t = now();
  G.day = window.__hour ?? 0.6; G.night = G.trip.night;      // the clock stands still. What changes is who has the light
  guard('gamepad', () => mods.gamepad.poll?.(real)); updateInput(real);
  if (G.mode !== 'title') for (const n of PLAY) guard(n, () => mods[n].update?.(dt));
  guard('start', () => mods.start.update?.(dt, real));
  for (const n of DRAW) guard(n, () => mods[n].update?.(dt));
  for (const n of LATE) guard(n, () => mods[n].update?.(n === 'camera' || n === 'audio' ? real : wall));
  endInput(); if (window.__blind) return; let drew = false; if (mods.sky?.render) guard('sky.render', () => { mods.sky.render(scene, view); drew = true; }); if (!drew) renderer.render(scene, view);
  slow = wall > 0.024 && !document.hidden ? slow + Math.min(wall, 0.25) : Math.max(0, slow - wall * 2);
  if (slow > 4 && G.quality) { G.quality = 0; emit('quality'); }
}
requestAnimationFrame(frame);

// Web fonts are a bonus: added late so they can never hold up the first frame.
const font = document.createElement('link'); font.rel = 'stylesheet';
font.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600&family=Saira+Stencil+One&display=swap'; document.head.append(font);

window.__off = {
  /** plays forward without drawing. each(G, i) runs before every step; return true to stop */
  sim: (secs = 1, each = null) => { for (let i = 0; i < secs * 30; i++) { const dt = 1 / 30; G.t += dt; G.hitstop = 0; G.night = G.trip.night; if (each?.(G, i) === true) return i / 30; for (const n of PLAY) guard(n, () => mods[n].update?.(dt)); } return secs; },
  G, get W() { return W; }, mods, emit, broken,
  tp: (x, z) => { G.player.x = x; G.player.z = z; }, give: (inv) => mods.actions.give(G.player, inv), hour: (h) => { window.__hour = h; },
  start: () => mods.start.start(), kill: () => mods.player.hurt(9999, null), trip: G.trip, skip: (s) => mods.voyage.skip(s), horn: () => mods.voyage.pullHorn(),
  cost: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
};
