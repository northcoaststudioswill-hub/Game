// Boot and loop. Owner: Doyle.
import { G, clamp, lerp, emit, on } from './state.js';
import { initInput, updateInput } from './input.js';
import * as shade from './shade.js';
import * as paint from './paint.js';
import { initMap, MAP, blocked } from './map.js';
import { loadSave } from './save.js';
import * as net from './net.js';
import * as base from './base.js';
import * as survival from './survival.js';
import * as debts from './debts.js';
import * as hud from './hud.js';
import { initTitle } from './title.js';
import { makePlayer, updatePlayer, respawn } from './player.js';
import { updateEnemies, resetEnemies, spawn } from './enemies.js';
import { drawTrails } from './trails.js';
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
const LEN = { roll: 0.52, hop: 0.34, hurt: 0.4, stagger: 0.95, dead: 1.2, flask: 0.9, mime: 1.3 };
const LOOK = { attack: { tell: 'windup', active: 'strike', recover: 'recover' }, roll: 'dodge', hop: 'dodge', hurt: 'stagger', flask: 'heal' };
export function look(a) {
  const st = a.act === 'attack' ? LOOK.attack[a.ph] || 'idle' : LOOK[a.act] || a.act;
  return { ...a, state: st, t: a.ph ? a.p : LEN[a.act] ? clamp(a.t / (a.act === 'stagger' && a.stagLen || a.act === 'hurt' && a.hurtLen || LEN[a.act])) : a.t % 1, clock: a.t, atk: a.move || 'light', mine: a === G.player };
}

let last = 0, frameNo = 0;
let screen = null;
loadSave(); initInput(); paint.init(document.getElementById('c')); screen = document.getElementById('c').getContext('2d'); initMap(); updateSun(); makePlayer();
// Wake in real shade that a body can stand in, on the camera's side of the wreck if there is any.
function darkSpot(cx, cy, r0, r1, ok = () => true) {
  let best = null, bs = 1e9; for (let r = r0; r <= r1; r += 0.6) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, [bx, by] = blocked(x, y, 0.5); if (Math.hypot(bx - x, by - y) > 0.01 || shade.coverage(x, y, 0.9) < 1 || !ok(x, y) || MAP.wells.some(w => Math.hypot(w.x - x, w.y - y) < 2.6)) continue; const s = r - Math.sin(a) * 3; if (s < bs) { bs = s; best = { x, y }; } } return best;
}
{ const s = darkSpot(...MAP.spawn, 0, 14) || { x: MAP.spawn[0], y: MAP.spawn[1] + 2 }; G.player.x = G.cam.x = s.x; G.player.y = G.cam.y = s.y; }
resetEnemies();
// A sunlit spot with your own dark right behind it: walk up through the shade and you are already standing right.
function litEdge(px, py) {
  let best = null, bs = 1e9; for (let r = 3.6; r <= 9; r += 0.45) for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, c = Math.cos(a), n = Math.sin(a), x = px + c * r, y = py + n * r, [bx, by] = blocked(x, y, 0.6); if (Math.hypot(bx - x, by - y) > 0.01 || shade.coverage(x, y, 0.45) > 0 || !shade.isShaded(x - c * 1.3, y - n * 1.3)) continue;
    let dark = 0; for (let q = 0; q < r - 1; q += 0.5) if (shade.isShaded(px + c * q, py + n * q)) dark++; const s = Math.abs(r - 5.5) + (1 - dark / (2 * (r - 1))) * 8 - n * 0.5; if (s < bs) { bs = s; best = { x, y }; } } return best;
}
// The first Picker works at the edge of your dark, alone and a little worn. Again after a death, until it is down.
function placeFirst() {
  if (G.save.stripped || G.save.buried || G.save.seen?.first) return;
  const p = G.player, e = G.enemies[0], s = litEdge(p.x, p.y) || darkSpot(p.x, p.y, 6, 9) || { x: p.x + 7, y: p.y + 1 };
  Object.assign(e, { x: s.x, y: s.y, hx: s.x, hy: s.y, hp: 90, max: 90, work: 14, first: true, face: Math.atan2(p.y - s.y, p.x - s.x) + Math.PI });
}
placeFirst(); on('respawn', placeFirst);
run(base, 'initBase'); run(hud, 'initHud'); safe('initTitle', initTitle); run(net, 'initNet');

function sim(raw) {
  let dt = raw; if (G.slow > 0) { G.slow -= raw; dt = raw * 0.05; } else if (G.slowmo > 0) { G.slowmo -= raw; dt = raw * 0.35; } G.dt = dt; G.t += dt;
  safe('input', updateInput, raw); updateSun();
  if (G.mode === 'play' || G.mode === 'dead') {
    safe('player', updatePlayer, dt); safe('enemies', updateEnemies, dt); safe('bosses', updateBosses, dt);
    run(survival, 'updateSurvival', dt); run(debts, 'updateDebts', dt); run(base, 'updateBase', dt);
  }
  return dt;
}
function frame(ts) {
  requestAnimationFrame(frame);
  const gap = clamp((ts - last) / 1000, 0, 0.1); last = ts; frameNo++; G.now = Date.now();
  // Slow machines take two smaller steps rather than playing in treacle.
  let dt = 0; const n = gap > 0.034 ? 2 : 1, raw = gap; for (let i = 0; i < n; i++) dt += sim(gap / n);
  run(net, 'updateNet', raw);
  const p = G.player, c = G.cam, f = 1 - Math.exp(-(G.ui.boss ? 3.5 : 5) * raw);
  // The camera leans toward whatever is trying to kill you, and steps back for a boss.
  const foe = G.ui.boss || p.lock || G.enemies.filter(e => e.aggro && !e.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  let tx = p.x + Math.cos(p.face) * 0.8, ty = p.y + Math.sin(p.face) * 0.6 - 0.5, tz = 1;
  if (foe && !p.dead) { const w = G.ui.boss ? 0.42 : 0.2, dx = clamp(foe.x - p.x, -9, 9), dy = clamp(foe.y - p.y, -9, 9); tx = p.x + dx * w; ty = p.y + dy * (G.ui.boss ? (dy > 0 && innerWidth > innerHeight ? 0.62 : 0.45) : w) + (G.ui.boss ? -0.9 : -0.5); if (G.ui.boss) tz = clamp(1.02 - Math.hypot(dx, dy) * 0.032, 0.7, 0.88) * (innerWidth < innerHeight ? 0.72 : 1); }
  if (G.ui.boss && !p.dead) { // whole machine and whole player in frame, clear of the boss bar and the gauge
    const m = paint.project(0, 1)[1] - paint.project(0, 0)[1], u = paint.project(0, 0, 0)[1] - paint.project(0, 0, 1)[1], H = innerHeight, phone = innerWidth < H, lo = H - (phone ? 225 : 125), hi = phone ? 250 : 50;
    const b = G.ui.boss, feet = Math.max(b.y, p.y), headB = paint.project(b.x, b.y, b.h + 0.6)[1], headP = paint.project(p.x, p.y, 2.2)[1], low = paint.project(0, feet)[1] - lo, high = hi - Math.min(headB, headP);
    const push = low > 0 && high > 0 ? 0 : low > 0 ? low / m : high > 0 ? -high / m : 0; ty = clamp(c.y + push, ty - 6, ty + 6) * (push ? 1 : 0) + (push ? 0 : ty); if (low > 0 && high > 0) tz *= 0.9;
  }
  c.zoom = lerp(c.zoom, tz, 1 - Math.exp(-2 * raw)); c.x = lerp(c.x, tx, f); c.y = lerp(c.y, ty, f);
  G.shake = Math.max(0, G.shake - raw * 40); c.shake = G.shake;
  safe('paint', paint.frame, { now: G.now, dt, cam: c, props: MAP.props, wells: MAP.wells, nodes: MAP.nodes.filter(n => n.left > 0), structs: G.structures, bodies: G.bodies, drops: G.drops, shots: G.shots, actors: [...G.enemies, ...G.peers, p, ...(G.holo ? [G.holo] : [])].map(look), ghost: G.ui.ghost, mode: G.mode });
  safe('trails', drawTrails, screen, dt);
  run(hud, 'updateHud', raw);
}
requestAnimationFrame(t => { last = t; frame(t); });

window.__game = {
  sim,
  G, MAP, shade, spawn, respawn, frames: () => frameNo,
  teleport: (x, y) => { G.player.x = x; G.player.y = y; G.cam.x = x; G.cam.y = y; },
  give: (glass = 100, bone = 100) => { G.save.glass += glass; G.save.bone += bone; },
  setPhase: q => { shade.setSunOffset(0); const n = shade.sunAngle(Date.now()) / (Math.PI * 2); shade.setSunOffset(((q - n + 1) % 1) * shade.SUN_PERIOD); },
  summon, heal: () => { G.player.hp = G.player.max; }, killAll: () => G.enemies.slice().forEach(e => e.onDeath({})),
};
