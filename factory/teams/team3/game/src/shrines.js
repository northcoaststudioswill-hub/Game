// whitcomb. Relays: the only places that hear you. Rest heals you, refills flasks, and puts every enemy back.
import * as THREE from 'three';
import { G, emit } from './state.js';
import { SHRINES, DOORS } from './mapdata.js';
import { addSolid } from './collide.js';
import { Builder, litMaterial } from './shapes.js';
import { levelUp, levelCost, spend, setPanel } from './player.js';
import { sfx } from './audio.js';

const looks = new Map(); let sheet = null, openAt = 0;
function build() { // a telemetry relay: tape drive, status screen, lattice mast, a dish that keeps looking for somebody
  const B = new Builder(), K = '#17191e', H = '#4a505b', W = '#d6d8d2', Y = '#c09a48', S = '#8f98a3';
  B.block(2.3, .22, 1.9, K, { p: [0, .11, 0] }).block(1.9, 1.3, 1.05, W, { p: [0, .86, -.1] }).block(1.96, .16, 1.1, Y, { p: [0, .34, -.1] }).block(.5, 1.5, .8, H, { p: [-1.15, .9, -.1] }).block(.5, 1.1, .8, H, { p: [1.15, .75, -.1] });
  B.block(1.5, .92, .1, K, { p: [0, .98, .45] }).cyl(.09, 1.4, 6, K, { p: [-1.1, .1, .8], r: [0, 0, 1.4] }).cyl(.11, 3.4, 6, S, { p: [0, 3, -.2] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.block(.05, .95, .05, S, { p: [s * .22, 1.9 + i * .62, -.2], r: [0, 0, (i % 2 ? 1 : -1) * s * .55] });
  B.block(.7, .07, .07, S, { p: [0, 2.6, -.2] }).block(.18, .5, .18, Y, { p: [0, 3.9, -.2] });
  const reel = new Builder().cyl(.33, .1, 14, '#c9ccc6', { r: [1.571, 0, 0] }).cyl(.12, .14, 6, Y, { r: [1.571, 0, 0] }); for (let i = 0; i < 3; i++) reel.block(.07, .5, .13, K, { r: [0, 0, i * 1.047] });
  const dish = new Builder().loft([[0, .1, .1], [.12, .55, .55], [.34, 1.02, 1.02], [.4, 1.06, 1.06]], 12, W, { r: [.95, 0, 0] }).cyl(.05, .9, 5, S, { p: [0, .38, .55], r: [.95, 0, 0] }).block(.16, .16, .16, Y, { p: [0, .62, .92] });
  const lamp = new Builder().block(1.3, .1, .06, '#ffe6bd', { p: [0, 1.6, .44], glow: 1.7 }).block(.1, 1.1, .06, '#ffe6bd', { p: [-1.15, .95, .32], glow: 1.7 }).cyl(.13, .2, 8, '#ffe6bd', { p: [.24, 2.62, -.12], glow: 1.9 }).block(2.1, .05, .05, '#ffe6bd', { p: [0, .25, .97], glow: 1.2 });
  return { body: B.geometry(), reel: reel.geometry(), dish: dish.geometry(), lamp: lamp.geometry() };
}
export function pool(scene, x, z, r, k = .5) { // a pool of lamplight: one additive disc, no real light
  if (!pool.tex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,1)'); q.addColorStop(.35, 'rgba(255,190,115,.42)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); pool.tex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: pool.tex, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .09, z); scene.add(m); return m;
}
export function initShrines(view) {
  const g = build(), mat = litMaterial();
  for (const s of SHRINES) {
    const root = new THREE.Group(); root.position.set(s.x, 0, s.z); const L = litMaterial(), body = new THREE.Mesh(g.body, mat), dish = new THREE.Mesh(g.dish, mat), lamp = new THREE.Mesh(g.lamp, L), reels = [-.36, .36].map(x => { const m = new THREE.Mesh(g.reel, mat); m.position.set(x, 1.02, .53); root.add(m); return m; }); dish.position.set(0, 4.15, -.2); body.castShadow = dish.castShadow = body.receiveShadow = true; root.add(body, dish, lamp); view.scene.add(root);
    looks.set(s.id, { dish, reels, power: L.userData.u.uPower, pool: pool(view.scene, s.x, s.z + 1.2, 6.5, .3), light: view.addLight?.({ x: s.x, z: s.z + 1.9, y: 2.2, power: 30, dist: 14, color: '#ffe4bd' }), spin: .2, k: .25 });
    G.shrines.set(s.id, { id: s.id, name: s.name, x: s.x, z: s.z, r: 6 }); addSolid('shrine:' + s.id, { x: s.x, z: s.z, r: 1.15, h: 4 });
    G.interact.set('shrine:' + s.id, { id: 'shrine:' + s.id, x: s.x, z: s.z, r: 3.9, hold: 0, label: () => G.mode === 'play' ? 'Rest at the ' + s.name : '', act: () => restAt(s.id) });
  }
}
export function updateShrines(dt) {
  for (const [id, l] of looks) { const mine = G.player?.shrine === id, to = mine ? 1 : .35; l.k += (to - l.k) * Math.min(1, dt * 2); l.spin += ((mine ? .9 : .15) - l.spin) * Math.min(1, dt); for (const r of l.reels) r.rotation.z -= l.spin * dt * 1.6; l.dish.rotation.y = Math.sin(performance.now() * .00011 * (mine ? 2 : 1)) * 2.4; const f = 1 + Math.sin(performance.now() * .003) * .04; l.power.value = l.k * f; l.pool.material.opacity = .62 * l.k * f; }
}
export function restAt(id) {
  const s = G.shrines.get(id), p = G.player; if (!s || p.dead) return;
  if (G.enemies.some(e => !e.dead && e.awake && Math.hypot(e.x - p.x, e.z - p.z) < 12)) { sfx('no'); import('./hud.js').then(h => h.toast('Not while something is hunting you.')); return; }
  Object.assign(p, { hp: p.maxHp, st: p.maxSt, heat: p.maxHeat, flasks: p.maxFlasks, shrine: id, state: 'rest', t: 0, lock: null, a: Math.atan2(s.x - p.x, s.z - p.z) });
  looks.get(id).spin = 7; sfx('rest', { x: s.x, z: s.z }); emit('rest', { id }); show(s);
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const STAT = { vigor: ['Suit', 'health +14'], wind: ['Air', 'stamina +9, returns faster'], edge: ['Servos', 'damage +9%'] };
const bladeCost = w => ({ scrap: Math.round(60 * Math.pow(1.6, w - 1)), coolant: 4 * w }), flaskCost = n => ({ scrap: 30 * (n - 2), coolant: 6 * (n - 2) });
const price = c => c.scrap + ' scrap' + (c.coolant ? ', ' + c.coolant + ' coolant' : ''), ago = t => { const m = Math.max(0, Date.now() - t) / 6e4; return m < 60 ? Math.max(1, Math.round(m)) + ' min ago' : m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
function show(s) {
  const host = document.getElementById('panel'); setPanel(true); openAt = performance.now();
  sheet?.remove(); sheet = el('div', 'w-sheet'); host.append(sheet); draw(s); addEventListener('keydown', key, true);
}
function key(e) { if (performance.now() - openAt > 250 && ['Escape', 'KeyE', 'KeyF', 'Enter'].includes(e.code) && !(e.code === 'Enter' && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopPropagation(); close(); } }
function close() { removeEventListener('keydown', key, true); sheet?.remove(); sheet = null; setPanel(false); if (G.player.state === 'rest') { G.player.state = 'idle'; G.player.t = 0; } sfx('paper'); emit('rest:end', {}); }
function draw(s) {
  const p = G.player, again = () => draw(s); sheet.replaceChildren();
  const head = el('header'); head.append(el('h2', '', s.name), el('p', '', `Healed. Injectors full. Everything you killed is back.`)); sheet.append(head);
  const purse = el('p', 'w-purse'); purse.append(el('b', '', p.scrap), ' scrap  ', el('b', '', p.coolant), ' coolant'); sheet.append(purse);
  const list = el('div', 'w-rows'); sheet.append(list);
  const row = (name, note, n, max, cost, buy) => {
    const b = el('button', 'w-row'), can = p.scrap >= cost.scrap && p.coolant >= (cost.coolant || 0) && n < max; b.type = 'button'; b.disabled = !can;
    const ink = el('span', 'w-ink'); for (let i = 0; i < Math.min(n, 14); i++) ink.append(el('i')); // one mark a level
    b.append(el('span', 'w-name', name), el('span', 'w-note', note), ink, el('span', 'w-cost', n >= max ? 'finished' : price(cost))); b.onclick = () => { if (buy()) { sfx('level'); emit('rest:bought', { name }); again(); } else sfx('no'); }; list.append(b);
  };
  for (const k in STAT) row(STAT[k][0], STAT[k][1], p.stats[k], 99, { scrap: levelCost() }, () => levelUp(k));
  row('Cutter', 'every hit, and every echo after it, +22%', p.weapon - 1, 5, bladeCost(p.weapon), () => spend(bladeCost(p.weapon)) && (p.weapon++, true));
  row('Injector', 'one more dose', p.maxFlasks - 3, 5, flaskCost(p.maxFlasks), () => spend(flaskCost(p.maxFlasks)) && (p.maxFlasks++, p.flasks++, true));
  const news = el('div', 'w-heard'); news.append(el('h3', '', 'Heard on the wire')); const say = t => news.append(el('p', '', t));
  const k = G.world?.kills?.splicer, open = DOORS.filter(d => d.id !== 'd1' && !d.gate && G.doors.get(d.id)?.open);
  say(k ? `The Splicer fell to ${k.name || 'somebody'}, ${ago(k.t)}.` : 'The Splicer is still working, west of here.');
  for (const d of open.slice(0, 3)) say(`${d.name} is open. ${G.doors.get(d.id).by || 'Somebody'} kicked it.`); if (!open.length) say('Every door on the Tether is welded shut.');
  const n = G.online || 0; say(n ? `${n} other${n > 1 ? 's' : ''} awake on the moon.` : 'Nobody else is awake.'); sheet.append(news);
  const go = el('button', 'w-go', 'Stand up'); go.type = 'button'; go.onclick = close; sheet.append(go);
}
