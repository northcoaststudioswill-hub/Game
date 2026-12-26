// STUB. Owner: marchetti. Title, onboarding, death and wake.
import { G, POI, on } from './state.js';
import { spawn } from './player.js';
import { spawnEnemy } from './enemies.js';
import { unlock } from './audio.js';
const T = document.getElementById('title'); let dead = 0;
export function init() {
  const h = document.createElement('h1'), b = document.createElement('button');
  h.textContent = 'HOMING'; b.textContent = 'Wake'; b.id = 'start'; b.onclick = start; T.append(h, b);
  on('playerDied', () => { G.mode = 'dead'; dead = 3; });
}
export function start() {
  if (G.mode !== 'title') return;
  unlock(); T.hidden = true; G.mode = 'play'; spawn(POI.pod.x, POI.pod.z); spawnEnemy('drifter', POI.pod.x + 1, POI.pod.z - 12);
}
export function update(dt, real) {
  if (G.mode === 'title') { G.camera.position.set(6, 2.2, 176); G.camera.lookAt(-6, 40, 60); }
  if (G.mode === 'dead' && (dead -= real) <= 0) { G.mode = 'play'; spawn(POI.firstHome.x, POI.firstHome.z); }
}
