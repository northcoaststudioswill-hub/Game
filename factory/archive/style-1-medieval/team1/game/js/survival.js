// Scrap and cells, lamps, cold, the hearth panel, forging and strengthening. Owner: marchetti.
import { G, POI, now, clamp, dist, damp, on, emit } from './state.js';
import { consume } from './input.js';
import { heightAt, addSolid } from './world.js';
import { makeNode, makeLamp } from './props.js';
import { burst } from './fx.js';
import { sfx } from './audio.js';
import { hurt } from './player.js';
import { respawnAll } from './enemies.js';
import * as build from './build.js';
import * as hud from './hud.js';
import { warmBase } from './net.js';

const REGROW = 15 * 60e3, HITS = 4;
export const nodes = [], lamps = [];
// Fixed places near things worth walking to. [kind, x, z]
const SPOTS = [
  ['scrap', -5, 154], ['scrap', 6, 150], ['scrap', -14, 146], ['scrap', 22, 144], ['scrap', -30, 134], ['scrap', 34, 124], ['cell', -20, 120],
  ['scrap', -46, 112], ['scrap', -60, 96], ['cell', -72, 104], ['scrap', 52, 110], ['cell', 98, 96], ['cell', 92, 52], ['scrap', 104, 78], ['scrap', 50, 46], ['cell', 40, 62],
  ['scrap', 28, 34], ['scrap', -36, 44], ['cell', -52, 58], ['scrap', -88, 40], ['scrap', -104, 8], ['cell', -96, -24], ['scrap', 44, -12], ['scrap', 76, -30], ['cell', 96, -52],
  ['scrap', -40, -40], ['scrap', -14, -62], ['cell', -80, -72], ['scrap', 20, -90], ['scrap', 60, -96], ['cell', 34, -128], ['scrap', -8, -140], ['scrap', 120, 20], ['cell', 140, 60], ['scrap', -140, 70], ['cell', -150, -40],
];

export function init() {
  SPOTS.forEach(([kind, x, z], i) => {
    const v = makeNode(kind); v.root.position.set(x, heightAt(x, z), z); v.root.rotation.y = i * 2.4; G.scene.add(v.root); addSolid({ x, z, r: 1 });
    nodes.push({ i, kind, x, z, left: HITS, back: 0, v });
  });
  for (const l of POI.lamps) { const v = makeLamp(); v.root.position.set(l.x, heightAt(l.x, l.z), l.z); G.scene.add(v.root); addSolid({ x: l.x, z: l.z, r: 0.5 }); lamps.push({ ...l, v, lit: false }); }
  on('enemyDied', ({ enemy: e }) => {
    if (e.kind === 'husk') return;
    const s = { drifter: 8, spitter: 10, hauler: 18, ferryman: 120, firsthome: 250 }[e.kind] || 8, c = { drifter: 0, spitter: 1, hauler: 2, ferryman: 6, firsthome: 10 }[e.kind] || 0;
    gain(s, c + (e.kind === 'drifter' && Math.random() < 0.4 ? 1 : 0));
  });
}
export function gain(scrap, cells = 0) { G.scrap += scrap; G.cells += cells; hud.gained(scrap, cells); emit('gained', { scrap, cells }); }
export function setLamp(id) { const l = lamps.find((q) => q.id === id); if (l && !l.lit) { l.lit = true; l.v.setLit(true); G.flags['lamp_' + id] = 1; } }
export function applyLevels(heal) {
  const p = G.player; p.maxHp = 100 + G.level.hp * 15; p.maxStam = 100 + G.level.stam * 10;
  if (heal) { p.hp = p.maxHp; p.stam = p.maxStam; p.flasks = p.maxFlasks; } else p.hp = Math.min(p.hp, p.maxHp);
}
export function setWeapon(w) { G.weapon = w; G.player.weapon = w; }

function strip(n) {
  const p = G.player;
  n.left--; n.v.setLeft(n.left / HITS); if (!n.left) n.back = now() + REGROW;
  burst(n.x + (p.x - n.x) * 0.4, p.y + 1, n.z + (p.z - n.z) * 0.4, { n: 16, color: n.kind === 'cell' ? 0x9fe0dc : 0xd89b6a, speed: 5 }); sfx('scrap', n);
  n.kind === 'cell' ? gain(1, 1) : gain(6);
}
function rest(x, z, id) {
  applyLevels(true); respawnAll(); G.flags.restAt = id; G.cold = 0; sfx('rest', { x, z }); emit('rest', { x, z });
}
const price = (n) => 25 + n * 20;
function hearthMenu() {
  const lv = G.level, items = [], f = Math.round(G.hearth.fuel), hours = G.hearth.fuel / (6 + 0.35 * build.base.pieces.length);
  items.push({ t: 'Feed the hearth', c: '1 cell', ok: G.cells > 0 && f < 95, fn: build.feed });
  const r = build.repairCost(); if (r) items.push({ t: 'Mend what is broken', c: `${r} scrap`, ok: G.scrap >= r, fn: build.repair });
  for (const [k, t] of [['hp', 'Thicker plate'], ['stam', 'Longer breath'], ['dmg', 'Sharper edge']]) if (lv[k] < 5) items.push({ t: `${t} ${['', 'I', 'II', 'III', 'IV', 'V'][lv[k] + 1]}`, c: `${price(lv[k])} scrap`, ok: G.scrap >= price(lv[k]), fn: () => { G.scrap -= price(lv[k]); lv[k]++; applyLevels(true); sfx('forge', G.hearth); return true; } });
  if (build.hasPiece('bench')) {
    for (const [w, s, c] of [['maul', 45, 3], ['pike', 35, 4]]) if (!G.owned.includes(w)) items.push({ t: `Forge the ${w}`, c: `${s} scrap, ${c} cells`, ok: G.scrap >= s && G.cells >= c, fn: () => { G.scrap -= s; G.cells -= c; G.owned.push(w); setWeapon(w); sfx('forge', G.hearth); return true; } });
    for (const w of G.owned) if (w !== G.weapon) items.push({ t: `Carry the ${w}`, c: '', ok: true, fn: () => { setWeapon(w); sfx('tick'); return true; } });
  } else items.push({ t: 'Forge a weapon', c: 'needs a bench', ok: false });
  hud.menu({ title: 'Hearth', note: f > 0 ? `Fuel for ${hours < 1 ? Math.round(hours * 60) + ' minutes' : hours.toFixed(1) + ' hours'}. While it burns, the walls hold.` : 'No fuel. The walls are coming down.', items, again: hearthMenu });
}

let armed = false, useT = 0, coldTick = 0;
export function update(dt) {
  const p = G.player, t = now(); useT -= dt;
  for (const n of nodes) if (!n.left && t > n.back) { n.left = HITS; n.v.setLeft(1); }
  if (G.mode !== 'play') { armed = p.armed; if (G.mode !== 'menu') hud.prompt(''); return; }
  // Swinging at a wreck strips it, and so does the use button.
  let near = null, nd = 3; for (const n of nodes) if (n.left) { const d = dist(n, p); if (d < nd) { nd = d; near = n; } }
  if (p.armed && !armed && near) strip(near);
  armed = p.armed;
  let what = '', act = null;
  const mine = build.base && dist(p, build.base) < 2.8, lamp = lamps.find((l) => dist(l, p) < 2.8), other = !mine && warmBase(p, 3);
  if (mine) { what = 'Rest at your hearth'; act = () => { rest(p.x, p.z, 'hearth'); hearthMenu(); }; }
  else if (lamp) { what = lamp.lit ? 'Rest at the lamp' : 'Light the lamp'; act = () => { if (!lamp.lit) { setLamp(lamp.id); emit('lamp', lamp); } rest(lamp.x, lamp.z, lamp.id); hud.toast('Rested. So is everything else.'); }; }
  else if (other) { what = `Rest at ${other.name}'s hearth`; act = () => { rest(p.x, p.z, G.flags.restAt || 'hearth'); hud.toast(`${other.name}'s fire is warm`); }; }
  else if (near) { what = near.kind === 'cell' ? 'Pull the cells' : 'Strip the wreck'; act = () => strip(near); }
  hud.prompt(G.building ? '' : what);
  if (act && !G.building && useT <= 0 && consume('use')) { useT = 0.45; act(); }
  if (consume('swap') && G.owned.length > 1) { setWeapon(G.owned[(G.owned.indexOf(G.weapon) + 1) % G.owned.length]); hud.toast(`The ${G.weapon}`); sfx('tick'); }
  if (consume('menu')) pauseMenu();
  // Night cold. A lit hearth, lamp or lantern pushes it back; a roof halves it.
  const lit = G.hearth?.fuel > 0, warm = (lit && dist(p, G.hearth) < 9) || lamps.some((l) => l.lit && dist(l, p) < 7) || (lit && build.base.pieces.some((q) => q.k === 'lantern' && dist(q, p) < 6)) || !!warmBase(p, 9);
  G.warm = warm;
  const rate = warm ? -0.12 : G.night > 0.4 && G.flags.firstDeath ? 0.009 * (build.sheltered(p) ? 0.5 : 1) : -0.03;
  G.cold = clamp(G.cold + rate * dt);
  if (G.cold >= 1 && (coldTick += dt) > 1) { coldTick = 0; p.hp -= 3; if (p.hp <= 0) { p.hp = 1; hurt(9999, { kind: 'cold' }); } }
  if (G.cold > 0.6) p.stam = Math.min(p.stam, p.maxStam * (1.3 - G.cold * 0.75));
}
export function pauseMenu() {
  hud.menu({ title: 'Held', note: G.touch ? 'Left thumb walks, right side looks. The curved stroke cuts, the wedge hits hard, the loop rolls.' : 'WASD walk, Shift run, Space roll. J or click cuts, K or right click hits hard. Q locks on, R heals, X changes weapon, B builds.', items: [{ t: 'Go on', c: '', ok: true, fn: () => false }] });
}
