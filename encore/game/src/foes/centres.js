// The five centrepieces. Breaking one opens the way up. (Knox)  First version: floor 0, the pyramid of a thousand cups; the others share a plinth ring until they get their own idea.
import * as THREE from 'three';
import { vec } from './index.js';
export function installCentres(G, F) {
  G.spawners.centre = def => {
    const pos = vec(def.pos), floor = def.floor ?? 0, tag = 'centre' + floor, defs = []; let done = false, t = 0;
    if (floor === 0) { // the pyramid of a thousand teacups: eight heavy plinths, and every cup stands on one below it, so pulling out the foot brings down the face
      const P = 8, s = 1.35, top = pos.y + 1.1 * s, ids = []; for (let i = 0; i < P; i++) { const a = i / P * 6.283; ids.push({ id: 'c0p' + i, a }); defs.push({ type: 'plinth', pos: [pos.x + Math.sin(a) * 2.35, pos.y, pos.z + Math.cos(a) * 2.35], yaw: a, tag, id: 'c0p' + i, scale: s }); }
      let below = ids; for (let t = 0; t < 12; t++) { const R = 3 - t * .262, cs = 1.5, y = top + t * .26 * cs * .97, n = Math.max(1, Math.round(R * 6.283 / .56)), row = []; for (let i = 0; i < n; i++) { const a = (i + (t % 2) * .5) / n * 6.283, id = `c0t${t}_${i}`; let on = below[0], bd = 9; for (const b of below) { const d = Math.abs(Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a))); if (d < bd) { bd = d; on = b; } } defs.push({ type: 'cup', pos: [pos.x + Math.sin(a) * R, y, pos.z + Math.cos(a) * R], yaw: a, tag, id, on: on.id, scale: cs }); row.push({ id, a }); } below = row; }
      defs.push({ type: 'teapot', pos: [pos.x, top + 12 * .26 * 1.5, pos.z], tag, on: below[0].id, scale: 2.1 });
    } else if (floor === 1) { // the great carousel: meet the horses head-on. What counts is your speed plus theirs.
      for (let i = 0; i < 8; i++) defs.push({ type: 'horse', pos: [pos.x + Math.sin(i / 8 * 6.283) * 5, pos.y + .05, pos.z + Math.cos(i / 8 * 6.283) * 5], yaw: i / 8 * 6.283 + Math.PI / 2, tag, id: 'c1h' + i, scale: 1.15 });
    } else if (floor === 2) { // the glasshouse: too short a run-up for the fountain, but every pane you go through makes you faster
      defs.push({ type: 'fountain', pos: pos.toArray(), tag, id: 'c2f' }); for (let l = 0; l < 4; l++) { const a = l * Math.PI / 2 + Math.PI / 4 * 0; for (let i = 0; i < 6; i++) { const d = 3 + i * 1.15; for (const s of [-1, 1]) defs.push({ type: 'pane', pos: [pos.x + Math.sin(a) * d + Math.cos(a) * s * .66, pos.y, pos.z + Math.cos(a) * d - Math.sin(a) * s * .66], yaw: a, tag, scale: 1.05 }); } }
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; defs.push({ type: 'urn', pos: [pos.x + Math.sin(a) * 3.4, pos.y, pos.z + Math.cos(a) * 3.4], tag }); }
    } else if (floor === 3) { // the Great Clock: nothing you own can knock it over, except time. Three files of clocks lead to it, and at the end of each stands a lamp that even a trotting start will topple.
      defs.push({ type: 'clock_great', pos: pos.toArray(), tag, id: 'c3g', yaw: Math.PI });
      for (let l = 0; l < 3; l++) { const a0 = Math.PI + (l - 1) * 1.05; const N = l === 1 ? 4 : 6, spot = i => { if (i < 0) return [0, 0]; const d = 3.2 + i * 1.75, a = a0 + i * .1 * (l - 1 || .6); return [Math.sin(a) * d, Math.cos(a) * d]; }; for (let i = 0; i < N; i++) { const d = 3.2 + i * 1.75, a = a0 + i * .1 * (l - 1 || .6); defs.push({ type: i === N - 1 ? 'lamp_tall' : 'clock_tall', pos: [pos.x + Math.sin(a) * d, pos.y, pos.z + Math.cos(a) * d], yaw: a, tag: tag + 'line', aim: [spot(i - 1)[0] - spot(i)[0], spot(i - 1)[1] - spot(i)[1]] }); } }
    } else for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; defs.push({ type: 'pane', pos: [pos.x + Math.sin(a) * .95, pos.y, pos.z + Math.cos(a) * .95], yaw: a, tag, scale: 1.25 }); }   // the cup under glass
    G.stock.add(defs); const big = ['plinth', 'fountain', 'clock_tall', 'statue', 'toybox'], feet = () => G.stock.items.filter(i => i.tag === tag && i.alive && big.includes(i.type)).length, all = feet();
    const count = t => G.stock.items.filter(i => i.tag === tag && i.alive && (!t || i.type === t)).length, horses = floor === 1 ? G.stock.items.filter(i => i.tag === tag) : []; let spin = 0, w = 1.05, sad = 0;
    const over = () => floor === 0 ? feet() <= 2 : floor === 1 ? count('horse') <= 2 : floor === 2 ? !count('fountain') : floor === 3 ? !count('clock_great') : count() < 4;
    function turn(dt) { // the lighter it gets, the faster it goes
      spin += w * dt; const left = count('horse'); w += (1.05 + (8 - left) * .09 - w) * dt; horses.forEach((h, i) => { if (!h.alive || h.st) return; const a = i / 8 * 6.283 + spin, R = 5; h.pos.set(pos.x + Math.sin(a) * R, pos.y + .15 + Math.sin(spin * 3 + i * 1.7) * .12, pos.z + Math.cos(a) * R); h.yaw = a + Math.PI / 2; h.mv = (h.mv || new THREE.Vector3()).set(Math.cos(a) * w * R, 0, -Math.sin(a) * w * R); G.stock.moved(h); }); }
    let fall = null, ft = 0, hold = 0;
    return { step(dt) {
      if (fall) { ft += dt; while (fall.length && fall[0].t <= ft) { const { i } = fall.shift(); if (!i.alive || i.st) continue; if (i.D.w) G.stock.smash(i, { speed: 8, src: 'collapse' }); else G.stock.spill(i, null, 4); } if (!fall.length) fall = null; }
      if (done) return; if (floor === 1 && Math.abs(G.player.pos.y - pos.y) < 13) turn(dt); if ((t = (t + 1) % 9)) return;
      if (floor === 3 && count('clock_great') && !G.stock.left(tag + 'line') && (sad += .1) > 3) G.stock.topple('c3g', new THREE.Vector3(0, 0, -1));   // every file spent and still standing: it has heard enough, and falls by itself
      if (over()) { done = true; const rest = G.stock.items.filter(i => (i.tag === tag || i.tag === tag + 'line') && i.alive && !i.st && (floor === 0 || floor === 1)); let lo = 1e9; for (const i of rest) lo = Math.min(lo, i.pos.y); // the held breath: what has lost its foot stands in the air for a moment, then it goes from below upwards, and the last cup is the top one
        fall = rest.map(i => ({ i, t: .05 + (i.pos.y - lo) * .10 + ((i.i * .618) % 1) * .07 })).sort((a, b) => a.t - b.t); hold = 1.65; G.events.emit('centre:break', { floor, pos: pos.clone() }); G.events.emit('breath', { on: true }); G.hitstop(.09); G.cam?.shake?.(1, .8); G.fx.burst?.('centre', pos.clone(), { floor }); }
    }, frame(dt, real) { // two clocks: the shop almost stands still, his thumb does not
      if (hold > 0) { hold -= Math.min(.05, real || dt); G.time.scale = hold > .6 ? .15 : hold > 0 ? .15 + (.6 - hold) / .6 * .85 : 1; if (hold <= 0) { G.time.scale = 1; G.events.emit('breath', { on: false }); } } }, dispose() { if (hold > 0) G.time.scale = 1; hold = 0; }, get done() { return done; } };
  };
}
