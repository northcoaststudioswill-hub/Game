// Boot and main loop. Owner: marchetti.
import * as THREE from 'three';
import { G, now, dayAt, clamp, on, emit } from './state.js';
import { initInput, updateInput, endInput } from './input.js';
import * as world from './world.js';
import * as models from './models.js';
import * as fx from './fx.js';
import * as player from './player.js';
import * as camera from './camera.js';
import * as combat from './combat.js';
import * as enemies from './enemies.js';
import * as bosses from './bosses.js';
import * as audio from './audio.js';
import * as save from './save.js';
import * as net from './net.js';
import * as build from './build.js';
import * as survival from './survival.js';
import * as husks from './husks.js';
import * as hud from './hud.js';
import * as story from './story.js';

const canvas = document.getElementById('view');
const renderer = G.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const scene = G.scene = new THREE.Scene();
const view = G.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1600);

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, G.quality ? 1.75 : 1.1));
  renderer.setSize(innerWidth, innerHeight, false);
  view.aspect = innerWidth / innerHeight;
  view.fov = view.aspect < 0.8 ? 72 : 58;
  view.updateProjectionMatrix();
}
addEventListener('resize', resize); on('quality', resize); resize();

// World first (heightAt, collide), then everything that stands on it. Saves load last, over defaults.
initInput(canvas);
const mods = { world, models, fx, audio, combat, player, camera, enemies, bosses, build, survival, husks, hud, story, net, save };
for (const k in mods) mods[k].init?.();

let last = performance.now(), slow = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const wall = clamp((ms - last) / 1000, 0, 1), real = Math.min(wall, 0.05); last = ms;
  let dt = real;
  if (G.hitstop > 0) { G.hitstop -= real; dt = real * 0.04; }
  G.t += dt;
  G.day = window.__hour ?? dayAt(now());
  G.night = clamp((G.day - 0.66) / 0.06) * clamp((1 - G.day) / 0.05);
  updateInput();
  if (G.mode !== 'title') {
    player.update(dt); enemies.update(dt); bosses.update(dt); husks.update(dt); combat.update(dt);
    build.update(dt); survival.update(dt);
  }
  story.update(dt, real);
  world.update(dt); models.update(dt); fx.update(dt);
  camera.update(real); audio.update(real); net.update(wall); save.update(wall); hud.update(wall);
  endInput();
  renderer.render(scene, view);
  slow = wall > 0.024 && !document.hidden ? slow + Math.min(wall, 0.25) : Math.max(0, slow - wall * 2);
  if (slow > 4 && G.quality) { G.quality = 0; emit('quality'); }
}
requestAnimationFrame(frame);

// Web fonts are a bonus: added late so they can never hold up the first frame.
const font = document.createElement('link'); font.rel = 'stylesheet';
font.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600&family=Saira+Stencil+One&display=swap';
document.head.append(font);

window.__game = {
  G, mods, emit,
  teleport: (x, z) => { G.player.x = x; G.player.z = z; },
  give: (scrap = 100, cells = 10) => { G.scrap += scrap; G.cells += cells; },
  setHour: (h) => { window.__hour = h; },
  start: () => story.start(),
  kill: () => player.hurt(9999, null),
};
