// Boot and main loop. Owner: marchetti. A module that is missing or broken is reported and skipped, so the rest still runs.
import * as THREE from 'three';
import { G, W, now, dayAt, clamp, on, emit } from './state.js';
import { settle } from './actions.js';
import { SPAWN } from './town.js';
import { initInput, updateInput, endInput } from './input.js';
import { OPT, setOption, setCanRender } from './options.js';

const canvas = document.getElementById('view'), renderer = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const scene = G.scene = new THREE.Scene(), view = G.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900), mods = {}, broken = new Set();
const guard = (name, fn) => { try { return fn(); } catch (e) { if (!broken.has(name)) { broken.add(name); console.error(`${name}.js:`, e); } } };
function resize() {
  const ratio = Math.min(devicePixelRatio || 1, G.quality ? 1.75 : 1); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  view.aspect = innerWidth / innerHeight; G.fov = view.aspect < 0.8 ? 72 : OPT.fov; view.fov = G.fov; view.updateProjectionMatrix(); guard('sea', () => mods.sea?.resize?.(innerWidth, innerHeight, ratio));
}
addEventListener('resize', resize); on('quality', resize);

const ORDER = ['save', 'sea', 'rooms', 'house', 'fx', 'audio', 'combat', 'player', 'camera', 'padfeel', 'hurl', 'rivals', 'hotel', 'actions', 'tide', 'hud', 'gamepad', 'options', 'start'];
const PLAY = ['player', 'rivals', 'hotel', 'combat', 'hurl', 'actions'], DRAW = ['tide', 'house', 'rooms', 'sea', 'fx'], LATE = ['camera', 'audio', 'save', 'hud'];
const loaded = await Promise.all(ORDER.map((n) => import(`./${n}.js`).catch((e) => { broken.add(n); console.error(`${n}.js did not load:`, e.message); return {}; }))); ORDER.forEach((n, i) => { mods[n] = loaded[i]; });

initInput(canvas); guard('save', () => mods.save.load());                       // the world exists before anybody looks at it
for (const n of ORDER) { if (n !== 'save' && n !== 'start') guard(n, () => mods[n].init?.()); if (n === 'player') { G.player ||= { x: SPAWN.x, z: SPAWN.z }; settle(G.player, { id: 'you', kind: 'player', name: 'You', no: 14, ...SPAWN, y: 0, r: 0.9 }); } }
G.houses = [G.player, ...G.bots]; guard('save', () => mods.save.init()); guard('start', () => mods.start.init()); resize();
setCanRender(() => !!mods.sea?.setPreset);
const apply = () => { guard('sea', () => mods.sea?.setPreset?.(OPT.preset)); resize(); }, volume = () => guard('audio', () => mods.audio?.setVolume?.(OPT.volume));
on('option', ({ key }) => { if (key === 'preset') apply(); if (key === 'fov') resize(); if (key === 'volume') volume(); }); apply(); volume();

// First visit: High on a real graphics card, Low on a phone or a software renderer. Then it steps down by itself if frames are slow, never up.
if (OPT.auto) { let name = ''; try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { /* hidden */ } G.gpu = name; if (!G.touch && !/swiftshader|llvmpipe|software|basic render/i.test(name) && !localStorageHas()) setOption('preset', 2, true); }
function localStorageHas() { try { return !!localStorage.getItem('no-fixed-address.options'); } catch { return false; } }
let slowT = 0, seenT = 0;
function govern(wall) { if (!OPT.auto || OPT.preset < 1 || G.mode !== 'play' || document.hidden || window.__step) return; seenT += wall; if (seenT < 4) return; slowT = wall > 0.021 ? slowT + wall : Math.max(0, slowT - wall); if (slowT > 3) { slowT = 0; seenT = 0; setOption('preset', OPT.preset - 1, true); } }

let last = performance.now();
function frame(ms) {
  requestAnimationFrame(frame);
  const wall = clamp((ms - last) / 1000, 0, 1), real = Math.min(wall, window.__step || 0.05); last = ms;   // __step: slow test machines may take bigger steps
  govern(wall); let dt = real; if (G.hitstop > 0) { G.hitstop -= real; dt = real * 0.04; } G.t += dt; W.t = now(); G.day = dayAt(now());
  G.enemies = G.boss ? [...G.bots, G.boss] : G.bots; G.houses = [G.player, ...G.enemies];
  guard('gamepad', () => mods.gamepad.poll?.(real)); updateInput(real);
  if (G.mode !== 'title' && G.mode !== 'menu') for (const n of PLAY) guard(n, () => mods[n].update?.(dt));
  guard('start', () => mods.start.update?.(dt, real)); for (const n of DRAW) guard(n, () => mods[n].update?.(dt)); for (const n of LATE) guard(n, () => mods[n].update?.(n === 'camera' || n === 'audio' ? real : wall));
  endInput(); if (!mods.sea?.render || broken.has('sea') || !guard('sea', () => (mods.sea.render(), true))) renderer.render(scene, view);
}
requestAnimationFrame(frame);
// Web fonts are a bonus: added late so they can never hold up the first frame.
const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&display=swap'; document.head.append(font);
window.__nfa = { G, get W() { return W; }, mods, emit, broken, tp: (x, z) => { G.player.x = x; G.player.z = z; }, give: (t = 50, s = 50) => { G.player.timber += t; G.player.steel += s; }, tide: (h) => { window.__tide = h; }, start: () => mods.start.start(), kill: () => mods.actions.fall(G.player, G.bots[0]), cost: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }) };
