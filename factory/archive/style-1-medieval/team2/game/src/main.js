// Boot and loop. Owner: Doyle.
import { G, clamp, lerp, emit } from './state.js';
import { initInput, updateInput } from './input.js';
import * as shade from './shade.js';
import * as paint from './paint.js';
import { initMap, MAP } from './map.js';
import { loadSave } from './save.js';
import * as net from './net.js';
import * as base from './base.js';
import * as survival from './survival.js';
import * as debts from './debts.js';
import * as hud from './hud.js';
import { initTitle } from './title.js';
import { makePlayer, updatePlayer, respawn } from './player.js';
import { updateEnemies, resetEnemies, spawn } from './enemies.js';
import { updateBosses, summon } from './bosses.js';

// Fitzgerald's modules are called through run(): a hook that isn't there yet is skipped, never a crash.
const seen = new Set();
const run = (mod, name, ...a) => mod[name] && safe(name, mod[name], ...a);
const safe = (name, f, ...a) => { try { return f(...a); } catch (e) { if (!seen.has(name)) { seen.add(name); console.error(name, e); } } };

function updateSun() {
  const d = shade.sunDir(G.now), g = shade.glare(G.now), was = G.sun.glare > 0.05;
  Object.assign(G.sun, { dx: d.x, dy: d.y, reach: shade.reach(G.now), glare: g, msToGlare: shade.msToGlare(G.now) });
  shade.update(G.now); if (g > 0.05 !== was) emit('glare', { on: !was });
}
// My actors hold act + ph; the painter wants one state and t running 0..1 through it.
const LEN = { roll: 0.52, hurt: 0.4, stagger: 0.95, dead: 1.2, flask: 0.9, mime: 1.3 };
const LOOK = { attack: { tell: 'windup', active: 'strike', recover: 'recover' }, roll: 'dodge', hurt: 'stagger', flask: 'heal' };
export function look(a) {
  const st = a.act === 'attack' ? LOOK.attack[a.ph] || 'idle' : LOOK[a.act] || a.act;
  return { ...a, state: st, t: a.ph ? a.p : LEN[a.act] ? clamp(a.t / (a.act === 'stagger' && a.stagLen || a.act === 'hurt' && a.hurtLen || LEN[a.act])) : a.t % 1, clock: a.t, atk: a.move || 'light', mine: a === G.player };
}

let last = 0, frameNo = 0;
loadSave(); initInput(); paint.init(document.getElementById('c')); initMap(); updateSun(); makePlayer();
{ const s = shade.nextShade(...MAP.spawn, 14); if (s) { G.player.x = s.x; G.player.y = s.y; } G.cam.x = G.player.x; G.cam.y = G.player.y; }
resetEnemies(); run(base, 'initBase'); run(hud, 'initHud'); safe('initTitle', initTitle); run(net, 'initNet');

function frame(ts) {
  requestAnimationFrame(frame);
  const raw = clamp((ts - last) / 1000, 0, 0.05); last = ts; frameNo++; G.now = Date.now();
  let dt = raw; if (G.slow > 0) { G.slow -= raw; dt = raw * 0.05; } else if (G.slowmo > 0) { G.slowmo -= raw; dt = raw * 0.35; } G.dt = dt; G.t += dt;
  safe('input', updateInput, raw); updateSun();
  if (G.mode === 'play' || G.mode === 'dead') {
    safe('player', updatePlayer, dt); safe('enemies', updateEnemies, dt); safe('bosses', updateBosses, dt);
    run(survival, 'updateSurvival', dt); run(debts, 'updateDebts', dt); run(base, 'updateBase', dt);
  }
  run(net, 'updateNet', raw);
  const p = G.player, c = G.cam, f = 1 - Math.exp(-6 * raw);
  c.x = lerp(c.x, p.x + Math.cos(p.face) * 0.8, f); c.y = lerp(c.y, p.y + Math.sin(p.face) * 0.6, f);
  G.shake = Math.max(0, G.shake - raw * 40); c.shake = G.shake;
  safe('paint', paint.frame, { now: G.now, dt, cam: c, props: MAP.props, wells: MAP.wells, nodes: MAP.nodes.filter(n => n.left > 0), structs: G.structures, bodies: G.bodies, drops: G.drops, shots: G.shots, actors: [...G.enemies, ...G.peers, p].map(look), ghost: G.ui.ghost, mode: G.mode });
  run(hud, 'updateHud', raw);
}
requestAnimationFrame(t => { last = t; frame(t); });

window.__game = {
  G, MAP, shade, spawn, respawn, frames: () => frameNo,
  teleport: (x, y) => { G.player.x = x; G.player.y = y; G.cam.x = x; G.cam.y = y; },
  give: (glass = 100, bone = 100) => { G.save.glass += glass; G.save.bone += bone; },
  setPhase: q => { shade.setSunOffset(0); const n = shade.sunAngle(Date.now()) / (Math.PI * 2); shade.setSunOffset(((q - n + 1) % 1) * shade.SUN_PERIOD); },
  summon, heal: () => { G.player.hp = G.player.max; }, killAll: () => G.enemies.slice().forEach(e => e.onDeath({})),
};
