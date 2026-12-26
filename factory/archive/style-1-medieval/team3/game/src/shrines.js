// whitcomb. Relays: the only places that hear you. Rest heals you, refills flasks, and puts every enemy back.
import * as THREE from 'three';
import { G, emit } from './state.js';
import { SHRINES, DOORS } from './mapdata.js';
import { addSolid } from './collide.js';
import { Builder, litMaterial } from './shapes.js';
import { levelUp, levelCost, spend, setPanel } from './player.js';
import { sfx } from './audio.js';

const looks = new Map(); let sheet = null, openAt = 0;
function build(view) {
  const B = new Builder(); // three legs, a drum of paper, a lamp: a chart recorder somebody left running
  B.cyl(1.15, .22, 8, '#4a4c50', { p: [0, .11, 0] }).cyl(.9, .12, 8, '#8b8474', { p: [0, .28, 0] });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; B.block(.16, 3.1, .2, '#34363a', { p: [Math.sin(a) * .52, 1.7, Math.cos(a) * .52], r: [0, a, 0] }).block(.34, .3, .5, '#c9c2b0', { p: [Math.sin(a) * .8, .3, Math.cos(a) * .8], r: [0, a, 0] }); }
  B.hoop(.56, .1, .14, 9, '#8d7750', { p: [0, 1.25, 0] }).hoop(.56, .1, .14, 9, '#8d7750', { p: [0, 2.35, 0] }).cyl(.72, .16, 8, '#c9c2b0', { p: [0, 3.25, 0] }).cyl(.05, 2.4, 6, '#34363a', { p: [0, 4.9, 0] });
  for (let i = 0; i < 3; i++) B.block(1.5 - i * .35, .07, .07, '#c9c2b0', { p: [0, 4.9 + i * .5, 0], r: [0, i * .5, 0] });
  const drum = new Builder().cyl(.4, .78, 14, '#e9e1cd', { p: [0, 0, 0] }).hoop(.41, .02, .05, 14, '#17150f', { p: [0, .1, 0] }).hoop(.42, .02, .03, 14, '#d8431f', { p: [0, -.14, 0], from: 0, to: 2.4 });
  const lamp = new Builder().cyl(.3, .42, 8, '#ffe6bd', { p: [0, 3.56, 0], glow: 1.6 }).cyl(.36, .08, 8, '#34363a', { p: [0, 3.82, 0] });
  return { body: B.geometry(), drum: drum.geometry(), lamp: lamp.geometry() };
}
export function pool(scene, x, z, r, k = .5) { // a pool of lamplight: one additive disc, no real light
  if (!pool.tex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,1)'); q.addColorStop(.35, 'rgba(255,190,115,.42)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); pool.tex = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: pool.tex, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .09, z); scene.add(m); return m;
}
export function initShrines(view) {
  const g = build(view), mat = litMaterial();
  for (const s of SHRINES) {
    const root = new THREE.Group(); root.position.set(s.x, 0, s.z); const L = litMaterial(), body = new THREE.Mesh(g.body, mat), drum = new THREE.Mesh(g.drum, mat), lamp = new THREE.Mesh(g.lamp, L); drum.position.y = 1.8; body.castShadow = drum.castShadow = true; root.add(body, drum, lamp); view.scene.add(root);
    looks.set(s.id, { drum, power: L.userData.u.uPower, pool: pool(view.scene, s.x, s.z, 7, .3), spin: .2, k: .25 });
    G.shrines.set(s.id, { id: s.id, name: s.name, x: s.x, z: s.z, r: 6 }); addSolid('shrine:' + s.id, { x: s.x, z: s.z, r: .95, h: 4 });
    G.interact.set('shrine:' + s.id, { id: 'shrine:' + s.id, x: s.x, z: s.z, r: 3.2, hold: 0, label: () => G.mode === 'play' ? 'Rest at the ' + s.name : '', act: () => restAt(s.id) });
  }
}
export function updateShrines(dt) {
  for (const [id, l] of looks) { const mine = G.player?.shrine === id, to = mine ? 1 : .35; l.k += (to - l.k) * Math.min(1, dt * 2); l.spin += ((mine ? .9 : .15) - l.spin) * Math.min(1, dt); l.drum.rotation.y += l.spin * dt; const f = 1 + Math.sin(performance.now() * .003) * .04; l.power.value = l.k * f; l.pool.material.opacity = .62 * l.k * f; }
}
export function restAt(id) {
  const s = G.shrines.get(id), p = G.player; if (!s || p.dead) return;
  if (G.enemies.some(e => !e.dead && e.awake && Math.hypot(e.x - p.x, e.z - p.z) < 12)) { sfx('no'); import('./hud.js').then(h => h.toast('Not while something is hunting you.')); return; }
  Object.assign(p, { hp: p.maxHp, st: p.maxSt, heat: p.maxHeat, flasks: p.maxFlasks, shrine: id, state: 'rest', t: 0, lock: null, a: Math.atan2(s.x - p.x, s.z - p.z) });
  looks.get(id).spin = 7; sfx('rest', { x: s.x, z: s.z }); emit('rest', { id }); show(s);
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const STAT = { vigor: ['Vigor', 'health +14'], wind: ['Wind', 'stamina +9, returns faster'], edge: ['Edge', 'damage +9%'] };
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
  const head = el('header'); head.append(el('h2', '', s.name), el('p', '', `Healed. Flasks full. Everything you killed is back.`)); sheet.append(head);
  const purse = el('p', 'w-purse'); purse.append(el('b', '', p.scrap), ' scrap  ', el('b', '', p.coolant), ' coolant'); sheet.append(purse);
  const list = el('div', 'w-rows'); sheet.append(list);
  const row = (name, note, n, max, cost, buy) => {
    const b = el('button', 'w-row'), can = p.scrap >= cost.scrap && p.coolant >= (cost.coolant || 0) && n < max; b.type = 'button'; b.disabled = !can;
    const ink = el('span', 'w-ink'); for (let i = 0; i < Math.min(n, 14); i++) ink.append(el('i')); // one pen stroke a level
    b.append(el('span', 'w-name', name), el('span', 'w-note', note), ink, el('span', 'w-cost', n >= max ? 'finished' : price(cost))); b.onclick = () => { if (buy()) { sfx('level'); emit('rest:bought', { name }); again(); } else sfx('no'); }; list.append(b);
  };
  for (const k in STAT) row(STAT[k][0], STAT[k][1], p.stats[k], 99, { scrap: levelCost() }, () => levelUp(k));
  row('Blade', 'every hit, and every echo after it, +22%', p.weapon - 1, 5, bladeCost(p.weapon), () => spend(bladeCost(p.weapon)) && (p.weapon++, true));
  row('Flask', 'one more drink', p.maxFlasks - 3, 5, flaskCost(p.maxFlasks), () => spend(flaskCost(p.maxFlasks)) && (p.maxFlasks++, p.flasks++, true));
  const news = el('div', 'w-heard'); news.append(el('h3', '', 'Heard on the wire')); const say = t => news.append(el('p', '', t));
  const k = G.world?.kills?.splicer, open = DOORS.filter(d => d.id !== 'd1' && !d.gate && G.doors.get(d.id)?.open);
  say(k ? `The Splicer fell to ${k.name || 'somebody'}, ${ago(k.t)}.` : 'The Splicer is still working, west of here.');
  for (const d of open.slice(0, 3)) say(`${d.name} is open. ${G.doors.get(d.id).by || 'Somebody'} kicked it.`); if (!open.length) say('Every door on the Tether is welded shut.');
  const n = G.online || 0; say(n ? `${n} other${n > 1 ? 's' : ''} awake on the moon.` : 'Nobody else is awake.'); sheet.append(news);
  const go = el('button', 'w-go', 'Stand up'); go.type = 'button'; go.onclick = close; sheet.append(go);
}
