// What you read. Enamel door plates and lit windows: your own house front is the health display. Owner: marchetti.
import * as THREE from 'three';
import { G, SOCKETS, CAP, clamp, dist } from './state.js';
import { reachable, worn, LEGS } from './actions.js';
import { ROOM } from './town.js';
import { input } from './input.js';

const el = document.getElementById('hud'), $ = {}, v = new THREE.Vector3(), marks = new Map(); let toasts = [], frame = 0, over = 0;
const make = (tag, id, parent = el) => { const e = document.createElement(tag); e.id = id; parent.append(e); return $[id] = e; };
const put = (e, s) => { if (e.__t !== s) { e.__t = s; e.textContent = s; } }, show = (e, on) => { if (e.hidden === on) e.hidden = !on; };
const BOX = { crown: [50, 2], roof: [50, 20], shoulderL: [24, 30], shoulderR: [76, 30], armL: [4, 44], armR: [96, 44], chest: [50, 62], back: [50, 80], hipL: [27, 64], hipR: [73, 64] };
export const KEYS = { use: ['E', 'A'], light: ['Click', 'RT'], heavy: ['Right click', 'RB'], dodge: ['Space', 'B'], heal: ['R', 'Y'], legs: ['B', 'D-pad up'], lock: ['Q', 'LT'], menu: ['Esc', 'Menu'], move: ['W A S D', 'Left stick'] };
/** Writes a line where {use} becomes the key or the button. No HTML from anywhere. */
export function rich(e, s) {
  const pad = input.device === 'pad' ? 1 : 0, sig = pad + s; if (e.__t === sig) return; e.__t = sig; e.replaceChildren();
  for (const part of s.split(/(\{\w+\})/)) { const k = part[0] === '{' && KEYS[part.slice(1, -1)]; if (k) { const q = document.createElement('kbd'); q.textContent = k[pad]; if (pad) q.className = 'pad ' + k[1].replace(/\W/g, ''); e.append(q); } else if (part) e.append(part); }
}
export function init() {
  const c = 15, win = (s) => `<g id="w-${s}" transform="translate(${BOX[s][0] - c / 2} ${BOX[s][1]})"><rect width="${c}" height="${c}" rx="1.5"/><path d="M${c / 2} 0V${c}M0 ${c / 2}H${c}"/></g>`;
  make('div', 'plate').innerHTML = `<svg viewBox="-8 -6 116 122" aria-hidden="true"><path class="legs" d="M36 84L20 112M64 84L80 112M42 84L36 114M58 84L64 114"/><path class="hut" d="M34 40L50 28L66 40V84H34z"/><clipPath id="core"><rect id="corefill" x="30" y="24" width="40" height="64"/></clipPath><path class="hutfill" clip-path="url(#core)" d="M34 40L50 28L66 40V84H34z"/>${SOCKETS.map(win).join('')}<text x="50" y="57" text-anchor="middle">14</text></svg>`;
  for (const s of SOCKETS) $['w-' + s] = document.getElementById('w-' + s); $.fill = document.getElementById('corefill');
  make('div', 'bulbs').append(...Array.from({ length: 14 }, () => document.createElement('i'))); make('div', 'stock'); make('div', 'goal'); make('div', 'toasts').setAttribute('role', 'status'); make('div', 'prompt'); make('div', 'foe'); make('div', 'dim'); $.goal.hidden = $.prompt.hidden = $.foe.hidden = true;
}
export function overdraw() { over = 1; }
export function update(dt) {
  show(el, G.mode !== 'title'); if (G.mode === 'title') return; frame++; const p = G.player; document.body.classList.toggle('cine', G.mode === 'cine' || G.mode === 'dead');
  if (frame % 3 === 0) {
    for (const s of SOCKETS) { const r = p.rooms[s], e = $['w-' + s], c = !r ? 'none' : r.lit && !p.dark ? 'lit' : 'off', q = r ? Math.round(clamp(r.hp / r.maxHp) * 10) : 0; if (e.__c !== c + q) { e.__c = c + q; e.setAttribute('class', c); e.style.setProperty('--q', q / 10); } }
    const core = clamp(p.hp / p.maxHp); $.fill.setAttribute('y', 24 + 64 * (1 - core)); $.plate.classList.toggle('bad', core < 0.35);
    const n = Math.round(clamp(p.stam / p.maxStam) * 14); [...$.bulbs.children].forEach((b, i) => { b.className = i < n ? 'on' : ''; });
    put($.stock, `${p.timber} timber   ${p.steel} steel   ${p.oil > 0 ? `oil ${Math.ceil(p.oil)}` : 'no oil'}`); $.stock.classList.toggle('low', p.oil < 15);
  }
  if (frame % 5 === 0) {
    let s = ''; if (G.mode === 'play' && !p.dead) { if (p.held) s = p.held.k === 'room' ? `{use} Wear the ${ROOM[p.held.type].name.toLowerCase()}   {light} Throw it` : '{light} Throw it   {heavy} Swing it'; else { const r = reachable(p, G.camYaw ?? p.yaw); if (r) s = r.kind === 'house' ? `{use} Tear a room off ${r.ref.name}` : r.kind === 'trunk' ? '{use} Pull up the trunk' : `{use} Grab the ${ROOM[(r.kind === 'loose' ? r.ref.thing : r.ref.room).type]?.name.toLowerCase() || 'trunk'}`; } }
    if (s) rich($.prompt, s); show($.prompt, !!s);
    const t = p.target && !p.target.dead ? p.target : G.boss && !G.boss.dead ? G.boss : null; show($.foe, !!t && G.mode === 'play'); if (t) { put($.foe, `${t.boss ? '' : 'No. ' + t.no + '  '}${t.name}`); $.foe.style.setProperty('--hp', clamp(t.hp / t.maxHp)); $.foe.dataset.rooms = t.rooms ? '\u25A0'.repeat(worn(t).filter((q) => t.rooms[q].lit).length) : ''; }
  }
  for (const b of G.bots) { const d = dist(b, p), on = !b.dead && d < 48 && G.mode === 'play'; mark('b' + b.no, on ? b : null, on ? (b.hip || 2) + 3.4 : 0, on ? `${b.no}  ${b.name}` : ''); }
  for (const m of marks.values()) place(m);
  toasts = toasts.filter((q) => { q.t -= dt; if (q.t < 0) { q.e.remove(); return false; } q.e.style.opacity = clamp(q.t * 2); return true; });
}
/** A small plate at a place in the world; call each frame or once, null removes it. */
export function mark(id, at, y = 0, label = '', cls = '') {
  let m = marks.get(id); if (!at) { if (m) { m.e.remove(); marks.delete(id); } return; }
  if (!m) { m = { e: document.createElement('div') }; m.e.className = 'mark ' + cls; el.append(m.e); marks.set(id, m); } Object.assign(m, { x: at.x, y, z: at.z, cls }); put(m.e, label);
}
function place(m) {
  v.set(m.x, m.y, m.z).project(G.camera); const back = v.z > 1; if (back) { v.x = -v.x; v.y = -1; } const x = (v.x * 0.5 + 0.5) * innerWidth, y = (0.5 - v.y * 0.5) * innerHeight, goal = m.cls === 'goal';
  if (!goal && (back || x < 0 || x > innerWidth || y < 0 || y > innerHeight)) { m.e.style.visibility = 'hidden'; return; } m.e.style.visibility = ''; m.e.style.transform = `translate(${clamp(x, 70, innerWidth - 70).toFixed(1)}px,${clamp(y, 90, innerHeight - 230).toFixed(1)}px) translate(-50%,-100%)`;
}
export function toast(text, secs = 3.5) { if (toasts.some((q) => q.text === text)) return; const e = document.createElement('p'); rich(e, text); $.toasts.append(e); toasts.push({ e, t: secs, text }); if (toasts.length > 3) toasts.shift().e.remove(); }
export function goal(s) { if (s) rich($.goal, s); show($.goal, !!s); }
