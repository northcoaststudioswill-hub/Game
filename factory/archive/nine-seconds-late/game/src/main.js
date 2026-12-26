// okafor. Boot order and the loop. Nothing here waits for the network.
import { G, on, emit, lerp } from './state.js';
import { createView } from './render.js';
import { createFx } from './fx.js';
import { buildMap, updateMap, zoneAt, MAP } from './map.js';
import { initDoors } from './doors.js';
import { initShrines } from './shrines.js';
import { initOnboard, updateOnboard } from './onboard.js';
import { showTitle } from './title.js';
import { initInput, updateInput } from './input.js';
import { initPlayer, updatePlayer } from './player.js';
import { initCombat, updateShots } from './combat.js';
import { initEnemies, updateEnemies } from './enemies.js';
import { initBosses, updateBosses } from './bosses.js';
import { initEchoes, updateEchoes } from './echoes.js';
import { initActors, updateActors } from './actors.js';
import { initHud, updateHud, banner } from './hud.js';
import { initAudio, unlock, updateAudio } from './audio.js';
import { initStore } from './store.js';
import { initNet, updateNet } from './net.js';
import { initBase, updateBase } from './base.js';
import { updateSurvival } from './survival.js';
import { settleAway } from './away.js';
import { showReport } from './report.js';

const view = createView(document.getElementById('view'));
const fx = createFx(view.scene);
G.view = view; G.fx = fx;

initPlayer(); initCombat(view, fx);
buildMap(view); initDoors(view); initShrines(view);
initEnemies(); initBosses(); initEchoes(); initActors(view); initBase(view);
initInput(view); initHud(view); initAudio(); initOnboard();
G.cam.x = G.player.x; G.cam.z = G.player.z;

Promise.resolve(initStore()).catch(e => console.warn('store', e));
try { initNet(); } catch (e) { console.warn('net', e); }

showTitle({
  onStart() {
    unlock();
    G.mode = 'play'; emit('game:start');
    const rep = settleAway();
    if (rep) showReport(rep);
  },
});

let last = performance.now(), zone = null;
function step(real) {
  G.real = real;
  // hit-stop: actors nearly freeze, camera and particles do not
  if (G.hitstop > 0) { G.hitstop -= real; G.dt = real * .04; } else G.dt = real;
  G.t += G.dt;
  updateInput(real);
  const live = G.mode !== 'title';
  if (live) {
    updatePlayer(G.dt); updateSurvival(G.dt); updateOnboard(real);
  }
  updateEnemies(G.dt); updateBosses(G.dt); updateEchoes(G.dt); updateShots(G.dt);
  updateBase(G.dt); updateNet(real); updateMap(real);
  const p = G.player, lead = 1.6;
  const tx = p.x + Math.sin(p.a) * lead + (G.cam.ox || 0), tz = p.z + Math.cos(p.a) * lead + (G.cam.oz || 0), k = 1 - Math.exp(-real * 5);
  G.cam.x = lerp(G.cam.x, tx, k); G.cam.z = lerp(G.cam.z, tz, k);
  const z = zoneAt(p.x, p.z);
  if (live && z && z.id !== zone) { zone = z.id; emit('zone', { id: z.id, name: z.name }); banner(z.name, ''); }
  view.setFocus(G.cam.x, G.cam.z, real);
  updateActors(G.dt); fx.update(real); updateHud(real); updateAudio(real);
}
let failed = 0;
function frame(now) {
  requestAnimationFrame(frame);
  view.pace?.(now - last);
  const real = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
  try { step(real); } catch (e) { if (failed++ < 5) console.error(e); }
  view.render(real);
}
requestAnimationFrame(frame);

// tester helpers
Object.assign(window.__game = window.__game || {}, {
  G, MAP, emit, on,
  async kill(id) { const { hurtEnemy } = await import('./enemies.js'), e = G.enemies.find(q => q.id === id || q.kind === id); if (e) { e.immune = false; hurtEnemy(e, 1e5, G.player, 'heavy'); } },
  boss(id, dead = false) { const a = Array.isArray(MAP.arenas) ? MAP.arenas.find(q => q.id === id) : MAP.arenas[id]; if (dead) G.bossesDead[id] = Date.now(); this.tp(a.x, a.z + 4); },
  sim(sec) { for (let i = 0; i < sec * 60; i++) step(1 / 60); }, // fast-forward without drawing, for tests
  start() { document.querySelector('#title button')?.click(); },
  tp(x, z) { Object.assign(G.player, { x, z }); G.cam.x = x; G.cam.z = z; },
  give(n = 200) { G.player.scrap += n; G.player.coolant += n; },
  heal() { G.player.hp = G.player.maxHp; },
  near() { return G.enemies.filter(e => !e.dead).map(e => ({ id: e.id, kind: e.kind, x: +e.x.toFixed(1), z: +e.z.toFixed(1), hp: e.hp, state: e.state, move: e.move })); },
});
