// Stencilled hull paint and instrument light: suit integrity is a waterline against draught marks, air is a mooring line
// that goes taut, sealant shots are ampoules, a boss is a hawser that frays from both ends. Owner: marchetti.
import { G, clamp, dist } from './state.js';
import { LABEL } from './away.js';
import { press } from './input.js';
import * as THREE from 'three';

const el = document.getElementById('hud'), v = new THREE.Vector3(), marks = new Map(), $ = {};
let shownHp = 100, toasts = [], over = 0, bossHp = 1, menuKeys = false, frame = 0;
const make = (tag, id) => { const e = document.createElement(tag); e.id = id; el.append(e); return $[id] = e; };
const put = (e, s) => { if (e && e.__t !== s) { e.__t = s; e.textContent = s; } };
const show = (e, on) => { if (e.hidden === on) e.hidden = !on; };

export function init() {
  let m = '', n = '';
  for (let i = 0; i <= 10; i++) { m += `M0 ${190 - i * 19}h${i % 5 ? 9 : 22}`; if (i % 2 === 0) n += `<text x="28" y="${195 - i * 19}">${i}</text>`; }
  el.innerHTML = `<svg id="draught" viewBox="0 0 74 250" role="img" aria-label="Suit integrity"><path d="${m}" fill="none" stroke="currentColor" stroke-width="3"/><g class="stencil" fill="currentColor" font-size="16">${n}</g><path id="lost" fill="#ff4a2e" opacity=".8"/><path id="wave" fill="none" stroke="var(--sea)" stroke-width="4"/><path id="sea" fill="var(--sea)" opacity=".55"/><g id="shots" fill="none" stroke="currentColor" stroke-width="2.5"></g></svg>
  <svg id="line" viewBox="0 0 360 70" role="img" aria-label="Stamina"><path d="M4 0V18M356 0V18" stroke="currentColor" stroke-width="6"/><path id="rope" fill="none" stroke-width="3.5"/><path id="burn" fill="none" stroke="var(--amber)" stroke-width="5" stroke-dasharray="5 7"/></svg>
  <svg id="boss" viewBox="0 0 600 46"><text id="bossname" class="stencil" x="300" y="17" text-anchor="middle" fill="currentColor" font-size="21"/><path id="hawser" fill="none" stroke="#ff4a2e" stroke-width="6"/><path id="fray" fill="none" stroke="#ff4a2e" stroke-width="2"/></svg>`;
  for (const id of ['draught', 'lost', 'wave', 'sea', 'shots', 'line', 'rope', 'burn', 'boss', 'bossname', 'hawser', 'fray']) $[id] = el.querySelector('#' + id);
  for (const id of ['cold', 'stock', 'fuel', 'toasts', 'hint', 'prompt', 'bar', 'panel']) make('div', id);
  $.panel.hidden = $.bar.hidden = $.hint.hidden = $.prompt.hidden = true; $.boss.style.display = 'none'; $.toasts.setAttribute('role', 'status');
  $.prompt.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); press('use'); });   // on a phone the words are the button
  addEventListener('keydown', (e) => {
    if (G.mode !== 'menu' || !menuKeys) return;
    const list = [...$.panel.querySelectorAll('button:not(:disabled)')], i = list.indexOf(document.activeElement);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') list[(i + 1) % list.length]?.focus();
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') list[(i - 1 + list.length) % list.length]?.focus();
    else if (e.code === 'Escape' || (e.code === 'KeyE' && i < 0)) closeMenu();
    else if (e.code === 'KeyE') document.activeElement.click(); else return;
    e.preventDefault();
  });
}
const wavy = (y, w) => `M-6 ${y}q8 ${-w} 16 0t16 0t16 0t16 0`;
export function overdrew() { over = 1; }
export function update(dt) {
  show(el, G.mode !== 'title'); document.body.classList.toggle('ontitle', G.mode === 'title'); if (G.mode === 'title') return;
  document.body.classList.toggle('cine', G.mode === 'cine' || G.mode === 'dead'); document.body.classList.toggle('panel', G.mode === 'menu'); document.body.classList.toggle('building', G.building);
  const p = G.player, hp = clamp(p.hp / p.maxHp); frame++;
  shownHp = p.hp > shownHp ? p.hp : Math.max(p.hp, shownHp - dt * 45);
  const y = 190 - hp * 190, y2 = 190 - clamp(shownHp / p.maxHp) * 190, w = 5 + Math.sin(G.t * 2) * 2;
  $.wave.setAttribute('d', wavy(y, w)); $.sea.setAttribute('d', `M-6 ${y}h7V190h-7z`); $.lost.setAttribute('d', `M-6 ${y2}h7V${y}h-7z`);
  const f0 = p.flasks + '/' + p.maxFlasks;
  if ($.shots.__t !== f0) { $.shots.__t = f0; $.shots.innerHTML = Array.from({ length: p.maxFlasks }, (_, i) => `<path transform="translate(${2 + i * 18} 207)" d="M3 5H11V24H3zM5 0H9V5" ${i < p.flasks ? 'fill="currentColor"' : 'opacity=".45"'}/>`).join(''); }
  const s = p.stam / p.maxStam; over = Math.max(0, over - dt * 1.5);
  const sag = clamp(s) * 92, shiver = s < 0.12 ? Math.sin(performance.now() * 0.06) * 2 : 0;
  $.rope.setAttribute('d', `M4 9Q180 ${9 + sag + shiver} 356 9`); $.rope.setAttribute('stroke', s < 0.12 ? '#ff4a2e' : 'currentColor');
  const debt = Math.max(clamp(-p.stam / 40), over * 0.4); $.burn.setAttribute('d', debt > 0.01 ? `M${180 - 176 * debt} ${9 + shiver}H${180 + 176 * debt}` : 'M0 0');
  $.cold.style.opacity = clamp(G.cold * 1.1 - 0.15);
  if (frame % 6 === 0) {
    put($.stock, `${G.scrap} scrap${G.cells ? `   ${G.cells} cell${G.cells > 1 ? 's' : ''}` : ''}`);
    const f = G.hearth ? Math.ceil(G.hearth.fuel) : -1; put($.fuel, f < 0 ? '' : f ? `Reactor ${f}` : 'Reactor cold'); $.fuel.classList.toggle('low', f >= 0 && f < 12);
  }
  const b = G.enemies.find((e) => (e.kind === 'ferryman' || e.kind === 'firsthome') && !e.dead && (e.state === 'fight' || e.engaged) && dist(e, p) < 60);
  $.boss.style.display = b && G.mode === 'play' ? '' : 'none';
  if (b) { put($.bossname, b.kind === 'ferryman' ? 'THE FERRYMAN' : 'THE FIRST HOME'); const h = clamp(b.hp / b.maxHp) * 280; $.hawser.setAttribute('d', `M${300 - h} 34H${300 + h}`); $.fray.setAttribute('d', `M${300 - h} 34l-12 -6M${300 - h} 34l-14 1M${300 - h} 34l-10 7M${300 + h} 34l12 -7M${300 + h} 34l14 2M${300 + h} 34l9 7`); }
  const t = p.target; if (t && !t.dead && G.mode === 'play') mark('target', t.x, t.y + (t.big ? 4 : 1.25), t.z, '', t.big ? null : t.hp / t.maxHp); else mark('target');
  for (const m of marks.values()) place(m);
  toasts = toasts.filter((q) => { q.t -= dt; if (q.t < 0) { q.e.remove(); return false; } q.e.style.opacity = clamp(q.t * 2); return true; });
}
/** A painted mark at a place in the world. Call again to move it; call with no position to remove it. */
export function mark(id, x, y, z, label = '', hp = null) {
  let m = marks.get(id);
  if (x === undefined) { if (m) { m.e.remove(); marks.delete(id); } return; }
  if (!m) { m = { e: document.createElement('div'), i: document.createElement('i'), s: document.createElement('span') }; m.e.className = 'mark ' + id; m.e.append(m.i, m.s); el.append(m.e); marks.set(id, m); }
  Object.assign(m, { x, y, z, label, hp });
}
function place(m) {
  v.set(m.x, m.y, m.z).project(G.camera); if (v.z > 1) { v.x = -v.x; v.y = -1; }
  const x = clamp((v.x * 0.5 + 0.5) * innerWidth, 60, innerWidth - 60), y = clamp((0.5 - v.y * 0.5) * innerHeight, 90, innerHeight - (G.touch ? 330 : 190));
  m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  if (m.hp !== null) m.i.style.setProperty('--hp', clamp(m.hp)); m.i.classList.toggle('hp', m.hp !== null);
  put(m.s, m.label ? `${m.label}  ${Math.round(Math.hypot(m.x - G.player.x, m.z - G.player.z))} m` : '');
}
export function toast(text, secs = 3) {
  if (toasts.some((q) => q.text === text)) return;
  const e = document.createElement('p'); e.textContent = text; $.toasts.append(e); toasts.push({ e, t: secs, text }); if (toasts.length > 3) toasts.shift().e.remove();
}
export function hint(text) { put($.hint, text || ''); show($.hint, !!text); }
export function prompt(text) { put($.prompt, text ? (G.touch ? text : `E   ${text}`) : ''); show($.prompt, !!text); }
export function gained(scrap, cells) { toast([scrap && `+${scrap} scrap`, cells && `+${cells} ${cells > 1 ? 'cells' : 'cell'}`].filter(Boolean).join('  '), 1.4); }

export function buildBar(o) {
  show($.bar, !!o); if (!o) return; $.bar.replaceChildren();
  o.list.forEach((k, i) => { const b = document.createElement('button'), c = document.createElement('small'); b.textContent = LABEL[k]; c.textContent = o.cost[k]; b.append(c); if (i === o.pick) b.className = 'on'; b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); o.choose(i); }; $.bar.append(b); });
  const h = document.createElement('p'); h.textContent = G.touch ? 'Curved stroke places. Hammer ends.' : 'Click or J places, X next piece, B ends'; $.bar.append(h);
}
export function menu({ title, note, items, again }) {
  G.mode = 'menu'; try { document.exitPointerLock?.(); } catch { /* not locked */ }
  const P = $.panel, h = document.createElement('h2'), n = document.createElement('p'); P.replaceChildren(h, n); show(P, true); prompt(''); menuKeys = true;
  h.textContent = title; n.textContent = note;
  for (const it of items) { const b = document.createElement('button'), a = document.createElement('span'), c = document.createElement('span'); a.textContent = it.t; c.textContent = it.c; b.append(a, c); b.disabled = !it.ok; b.onclick = () => { const did = it.fn(); if (again) { if (did) again(); } else closeMenu(); }; P.append(b); }
  if (again) { const s = document.createElement('p'), b = document.createElement('button'); s.textContent = `${G.scrap} scrap, ${G.cells} cell${G.cells === 1 ? '' : 's'}`; s.className = 'have'; b.textContent = 'Back outside'; b.className = 'close'; b.onclick = closeMenu; P.append(s, b); }
}
export function closeMenu() { show($.panel, false); menuKeys = false; if (G.mode === 'menu') G.mode = 'play'; }
