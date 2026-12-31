// What you read while you play. Funfair bulbs for health and breath, enamel for the rest. Owner: okafor.
// Kept for everyone: toast, hint, prompt, gained, mark, overdrew, buildBar, menu, closeMenu. New: goal, report, hot bar.
import * as THREE from 'three';
import { G, on, clamp, dist } from './state.js';
import { press, input } from './input.js';
import { rich, cap } from './glyphs.js';
import { icon } from './icons.js';
import { pressSign, screw, rr, drawBulb, TEAL, CREAM, NAVY, SUN } from './sign.js';

const el = document.getElementById('hud'), v = new THREE.Vector3(), marks = new Map(), $ = {};
let toasts = [], over = 0, bossLag = 1, burst = 0, lastHp = 100, hotSig = '', name = id => id, focus = null, sel = 0, phone = false, plate = null, plateKey = '', act = null, flick = 0;
const make = (tag, id, cls, par = el) => { const e = document.createElement(tag); if (id) { e.id = id; $[id] = e; } if (cls) e.className = cls; par.append(e); return e; };
const put = (e, s) => { if (e.__t !== s) { e.__t = s; e.textContent = s; } }, show = (e, on) => { if (e.hidden === on) e.hidden = !on; };
const tap = (e, fn) => e.addEventListener('pointerdown', q => { q.preventDefault(); q.stopPropagation(); fn(q); });

export function init() {
  if ($.board) return; for (const id of ['board', 'bossbar']) make('canvas', id);
  for (const id of ['cold', 'wash', 'clock', 'dot', 'goal', 'feed', 'toasts', 'hint', 'bar', 'hot', 'ammo', 'report', 'panel']) make('div', id); make('button', 'prompt');
  for (const id of ['goal', 'hint', 'prompt', 'bar', 'report', 'panel', 'ammo']) $[id].hidden = true; $.toasts.setAttribute('role', 'status');
  tap($.prompt, () => press('use'));
  for (let i = 0; i < 6; i++) { const b = make('button', '', 'slot', $.hot); tap(b, () => pick(i)); }
  addEventListener('keydown', e => { if (G.mode === 'play' && /^Digit[1-6]$/.test(e.code)) pick(+e.code[5] - 1); });
  addEventListener('wheel', e => { if (G.mode === 'play' && !G.building) step(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !$.panel.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeMenu(); } }, true);
  tap($.board, () => press('menu')); on('dry', () => toast('No shells left for it')); on('bossOpen', () => toast('Vents open. Now', 2)); on('locked', d => { if (d.actor === G.player) toast(`Locked. You need the key to plot ${d.piece.plot}, or a breaching charge`); }); on('hitmark', d => { $.dot.className = d.kill ? 'hit kill' : 'hit'; flick = .12; }); on('gathered', d => { if (d.actor === G.player) gained(d.inv); }); on('looted', d => { if (d.actor === G.player) gained(d.inv); });
  import('./items.js').then(m => { name = m.itemName; KINDS = m.ITEMS; }).catch(() => {}); import('./actions.js').then(m => { act = m; }).catch(() => {}); import('./combat.js').then(m => { focus = m; }).catch(() => {});
}
export const nameOf = id => name(id);
let KINDS = {}; const EAT = { has: id => ['food', 'care'].includes(KINDS[id]?.kind) };
/** Hand slot i: food and bandages are used on the spot, everything else goes into your hand. */
export function pick(i) {
  const p = G.player, id = p?.hot?.[i]; if (!p || p.dead) return; if (!id || !(p.inv[id] > 0)) { if (id !== 'rock') return; }
  if (EAT.has(id)) { const r = act?.use?.(p, id); if (typeof r === 'string') toast(r); return; }
  sel = i; if (p.weapon === id && KINDS[id]?.kind === 'gun') return press('heal');   // tap the gun you hold: reload
  if (p.act && !p.act.loose) return; act?.equip?.(p, p.weapon === id ? 'none' : id); hotSig = '';
}
export function step(d) { const p = G.player; if (!p?.hot) return; for (let n = 1; n <= 6; n++) { const i = (sel + d * n + 60) % 6, id = p.hot[i]; if (id && p.inv[id] > 0 && !EAT.has(id)) { sel = i; act?.equip?.(p, id); hotSig = ''; return; } } }
/** The tide board: what the sea does next, and when. full 0..1 = how much time or water is left. */
export function clock(label, time, red, full) { const c = $.clock, s = label + time + red; c.style.setProperty('--full', clamp(full)); if (c.__s === s) return; c.__s = s; c.className = red ? 'red' : ''; c.replaceChildren(); make('span', '', '', c).textContent = label; if (time) make('b', '', '', c).textContent = time; }
export function washOver(k) { $.wash.style.opacity = k; $.wash.style.setProperty('--k', 1 - k); }
export function overdrew() { over = 1; }

// the board: bulbs are health, five to a lamp; the amber string is breath
function drawBoard(p, dt) {
  const w = phone ? 196 : 292, h = phone ? 78 : 104, cv = $.board, d = Math.min(2, devicePixelRatio || 1), key = w + 'x' + h;
  if (plateKey !== key) { plateKey = key; plate = pressSign(w, h, { wear: .55, paint: (x, y) => y > h - (phone ? 26 : 34) ? CREAM : (rr(x, y, 6, 6, w - 6, h - (phone ? 30 : 40), 5) > -2 ? SUN : TEAL), cut: q => { for (const [x, y] of [[9, 9], [w - 9, 9], [9, h - 9], [w - 9, h - 9]]) screw(q, x, y); q.lineWidth = 1.4; q.strokeRect(4, h - (phone ? 26 : 34), w - 8, .1); } }); cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.drawImage(plate, 0, 0, w, h);
  const hp = Math.max(0, p.hp), max = p.maxHp, n = 20, per = max / n, x0 = phone ? 58 : 88, gx = (w - x0 - 16) / 9, low = hp < max * .3; if (hp < lastHp - .5) burst = 1; lastHp = hp; burst = Math.max(0, burst - dt * 3);
  for (let i = 0; i < n; i++) { const k = clamp((hp - i * per) / per), dying = k <= 0 && hp > 0 && i < (hp + burst * 25) / per; const lit = k > 0 ? .35 + k * .65 : dying ? Math.random() * burst : 0; drawBulb(c, x0 + (i % 10) * gx, (phone ? 13 : 17) + (i > 9 ? 1 : 0) * (phone ? 13 : 17), phone ? 4 : 5.4, low ? 'red' : 'warm', low && k > 0 ? lit * (.7 + .3 * Math.sin(G.t * 9)) : lit); }
  over = Math.max(0, over - dt * 1.6); const s = p.stam / (p.maxStam || 100), sn = 15, sx = (w - x0 - 16) / (sn - 1); for (let i = 0; i < sn; i++) { const k = clamp(s * sn - i); drawBulb(c, x0 + i * sx, phone ? 41 : 53, phone ? 2.2 : 3, s <= 0 || over > .5 ? 'red' : 'amber', over > .5 && i < 5 ? Math.random() : k); }
  c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `700 ${phone ? 32 : 46}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(Math.ceil(hp), (phone ? 30 : 46) + 1, (phone ? 28 : 36) + 2); c.fillStyle = low ? '#ffb39c' : '#f4f3e8'; c.fillText(Math.ceil(hp), phone ? 30 : 46, phone ? 28 : 36);
  const food = Math.round(clamp((p.food ?? 100) / 100) * 100), warm = Math.round(100 - clamp(p.cold > 1 ? p.cold / 100 : p.cold || 0) * 100), y = h - (phone ? 13 : 17); c.font = `600 ${phone ? 14 : 18}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; c.textAlign = 'left';
  [['food', food, food < 25], ['warmth', warm, warm < 35]].forEach(([t, q, bad], i) => { const X = (phone ? 16 : 22) + i * (w / 2 - 6); if (bad) { c.fillStyle = '#c8391c'; c.fillRect(X - 6, y - (phone ? 9 : 11), w / 2 - 16, phone ? 18 : 22); } c.fillStyle = bad ? '#fff6ea' : '#17323c'; c.fillText(`${t}  ${q}`, X, y + 1); });
}
function drawBoss(b, dt) {
  const w = Math.min(560, innerWidth - 24), h = 54, d = Math.min(2, devicePixelRatio || 1), cv = $.bossbar; if (cv.width !== Math.round(w * d)) { cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.__p = pressSign(w, h, { paint: () => NAVY, wear: .7, S: 1.5, cut: q => { screw(q, 9, 9); screw(q, w - 9, 9); } }); }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.drawImage(cv.__p, 0, 0, w, h); const k = clamp(b.hp / b.maxHp); bossLag += (k - bossLag) * Math.min(1, dt * 3);
  c.font = '700 22px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f4f3e8'; c.fillText(b.name || b.kind, w / 2, 17); const n = Math.floor((w - 40) / 13); for (let i = 0; i < n; i++) { const q = (i + .5) / n; drawBulb(c, 26 + i * (w - 52) / (n - 1), 38, 4, 'red', q < k ? 1 : q < bossLag ? Math.random() : 0); }
}
export function update(dt) {
  const title = G.mode === 'title'; show(el, !title); document.body.classList.toggle('ontitle', title); if (title) return; const p = G.player; if (!p) return;
  const ph = innerWidth < 700 || innerHeight < 480; if (ph !== phone) { phone = ph; document.body.classList.toggle('phone', ph); }
  for (const [c, q] of [['panel', G.mode === 'menu'], ['cine', G.mode === 'cine' || G.mode === 'dead'], ['building', !!G.building], ['touch', G.touch]]) document.body.classList.toggle(c, q);
  drawBoard(p, dt); $.cold.style.opacity = clamp((p.cold > 1 ? p.cold / 100 : p.cold || 0) * 1.2 - .4);
  const q0 = G.boss && typeof G.boss === 'object' ? G.boss : G.enemies.find(e => (e.boss || e.kind === 'boss') && !e.dead && (e.engaged || e.awake || e.state === 'fight')), b = q0 && !q0.dead && dist(q0, p) < 60 ? q0 : null; document.body.classList.toggle('bossing', !!b); show($.bossbar, !!b && G.mode === 'play'); if (b) drawBoss(b, dt); else bossLag = 1;
  if (p.hot && KINDS) for (const id in p.inv) if (EAT.has(id) && p.inv[id] > 0 && !p.hot.includes(id)) { const i = p.hot.lastIndexOf(null); if (i > 0) p.hot[i] = id; }   // food and patches are one key away
  const sig = p.weapon + '|' + (p.hot || []).map(i => i ? i + (p.inv?.[i] || 0) : '').join(); if (sig !== hotSig) { hotSig = sig; [...$.hot.children].forEach((s, i) => { const id = p.hot?.[i], n = id ? p.inv?.[id] || 0 : 0; s.className = 'slot' + (id && id === p.weapon ? ' on' : '') + (id && !n ? ' out' : ''); s.innerHTML = (id ? icon(id) : '') + `<i>${i + 1}</i>` + (n > 1 ? `<b>${n}</b>` : ''); s.setAttribute('aria-label', id ? name(id) : 'Empty slot'); }); }
  buildUi(p);
  const f = focus?.focus; flick -= dt; if (flick <= 0) { const c = f?.node ? (f.on ? 'on' : f.near ? 'near' : '') : ''; if ($.dot.className !== c) $.dot.className = c; } show($.dot, G.mode === 'play');
  const gun = KINDS[p.weapon]?.kind === 'gun'; show($.ammo, gun && G.mode === 'play' && !G.building); if (gun) { const n = p.mag?.[p.weapon] || 0, left = p.inv?.[KINDS[p.weapon].ammo] || 0; put($.ammo, `${n} loaded, ${left} spare`); $.ammo.className = n ? '' : 'none'; }
  const t = p.target; if (t && !t.dead && G.mode === 'play') mark('target', t.x, t.y + (t.big ? 4 : 1.25), t.z, '', t.big ? null : t.hp / t.maxHp); else mark('target');
  const w = plr?.wants?.at; if (w && G.mode === 'play' && !p.dead && !(pr && Math.hypot(w.x - p.x, w.z - p.z) < 6)) mark('wants', w.x, w.y, w.z, plr.wants.name); else mark('wants');
  for (const m of marks.values()) place(m);
  toasts = toasts.filter(q => { q.t -= dt; if (q.t < 0) { q.e.remove(); return false; } if (q.t < .4) q.e.style.opacity = q.t * 2.5; return true; });
}
/** A sign standing at a place in the world. Call again to move it; call with no position to remove it. */
export function mark(id, x, y, z, label = '', hp = null) {
  let m = marks.get(id); if (x === undefined) { if (m) { m.e.remove(); marks.delete(id); } return; }
  if (!m) { m = { e: make('div', '', 'mark ' + id) }; m.i = make('i', '', '', m.e); m.s = make('span', '', '', m.e); marks.set(id, m); } Object.assign(m, { x, y, z, label, hp });
}
function place(m) {
  v.set(m.x, m.y, m.z).project(G.camera); if (v.z > 1) { v.x = -v.x; v.y = -1; } const px = (v.x * .5 + .5) * innerWidth, py = (.5 - v.y * .5) * innerHeight, x = clamp(px, 50, innerWidth - 50), y = clamp(py, phone ? 110 : 70, innerHeight - (G.touch ? 330 : 150));
  m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; m.i.classList.toggle('hp', m.hp !== null); if (m.hp !== null) m.i.style.setProperty('--hp', clamp(m.hp)); put(m.s, m.label ? `${m.label}, ${Math.round(Math.hypot(m.x - G.player.x, m.z - G.player.z))} m` : '');
}
export function toast(text, secs = 3) { text = String(text).slice(0, 140); const old = toasts.find(q => q.text === text); if (old) { old.t = secs; return; } const e = make('p', '', '', $.toasts); e.textContent = text; toasts.push({ e, t: secs, text }); if (toasts.length > 3) toasts.shift().e.remove(); }
export function hint(text) { rich($.hint, text || ''); show($.hint, !!text); }
/** What you are after right now, one line. done: 0..1 fills the sign. */
export function goal(text, done = 0) { show($.goal, !!text && G.mode !== 'title'); if (text) { rich($.goal, text); $.goal.style.setProperty('--done', clamp(done)); } }
let pr = ''; export function prompt(text) { const s = text ? input.device + text : ''; if (s === pr) return; pr = s; $.prompt.replaceChildren(); if (text) { if (input.device !== 'touch') $.prompt.append(cap('use')); make('span', '', '', $.prompt).textContent = text; } show($.prompt, !!text); }
const feed = new Map();
/** gained({wood: 4}) or the old gained(scrap, cells). Same item within 2.5 s adds up on one line. */
export function gained(a, b) {
  const inv = typeof a === 'object' && a ? a : { scrap: a || 0, alloy: b || 0 };
  for (const id in inv) { if (!(inv[id] > 0)) continue; let f = feed.get(id); if (!f) { f = { e: make('p', '', '', $.feed), n: 0 }; f.e.innerHTML = icon(id); f.s = make('span', '', '', f.e); feed.set(id, f); } f.n += inv[id]; f.s.textContent = `+${f.n} ${name(id)}`; f.e.style.animation = 'none'; void f.e.offsetWidth; f.e.style.animation = ''; clearTimeout(f.k); f.k = setTimeout(() => { f.e.remove(); feed.delete(id); }, 2500); }
}
// the build bar follows G.building (base.js owns what each piece does)
let plr = null; import('./player.js').then(m => { plr = m; }).catch(() => {});
let base = null, bsig = ''; import('./base.js').then(m => { base = m; }).catch(() => {});
function buildUi(p) {
  const L = base?.BUILD_LIST; const kind = G.building && L ? G.building : '', why = kind && base.building?.why || '', s = kind + (base?.building?.name || '') + why + JSON.stringify(kind ? p.inv : 0) + input.device; if (s === bsig) return; bsig = s; if (!kind) return buildBar(null);
  const B = base.building; buildBar({ list: L, pick: L.indexOf(kind), name: B?.kind === kind && B.name, need: k => (k === kind && B?.kind === k && B.need) || base.PIECES[k]?.need || {}, have: p.inv, why, choose: i => { G.building = L[i]; bsig = ''; } });
}
/** Pieces while a ghost is up. o = {list, pick, need(kind), have, why, choose(i)} or null */
export function buildBar(o) {
  show($.bar, !!o); if (!o) return; const at = $.bar.querySelector('.row')?.scrollLeft || 0; $.bar.replaceChildren(); const k0 = o.list[o.pick], ok = k => Object.entries(o.need(k)).every(([i, n]) => (o.have[i] || 0) >= n);
  const h = make('p', '', 'what', $.bar); make('em', '', '', h).textContent = o.name || PIECE[k0] || k0; for (const [i, n] of Object.entries(o.need(k0))) { const c = make('span', '', (o.have[i] || 0) >= n ? '' : 'short', h); c.innerHTML = icon(i); c.append(`${Math.min(999, o.have[i] || 0)}/${n}`); }
  const r = make('div', '', 'row', $.bar); o.list.forEach((k, i) => { const b = make('button', '', 'slot' + (i === o.pick ? ' on' : '') + (ok(k) ? '' : ' out'), r); b.innerHTML = icon(k); b.setAttribute('aria-label', PIECE[k] || k); let x = 0; b.onpointerdown = e => { x = e.clientX; e.stopPropagation(); }; b.onclick = e => { e.stopPropagation(); if (Math.abs(e.clientX - x) < 12) o.choose(i); }; }); r.scrollLeft = at; if (phone) r.children[o.pick].scrollIntoView({ inline: 'nearest', block: 'nearest' });
  rich(make('p', '', o.why ? 'why' : '', $.bar), o.why || (input.device === 'pad' ? '{RT} place, hold to keep going  {X} turn  {side} next  {R3} upgrade  {B} done, hold to remove' : input.device === 'touch' ? 'The big key places, the small one turns, the house ends' : '{place} place  {turn} turn  {next} next  {build} done'));
}
/** A noticeboard with things to press. items: [{t, c, ok, run}] */
export function menu({ title, note, items, again, close = 'Close' }) {
  G.mode = 'menu'; try { document.exitPointerLock?.(); } catch { /* not locked */ } const P = $.panel; P.replaceChildren(); show(P, true); prompt(''); make('h2', '', '', P).textContent = title; if (note) make('p', '', '', P).textContent = note;
  for (const it of items) { const b = make('button', '', 'line', P); make('span', '', '', b).textContent = it.t; make('span', '', '', b).textContent = it.c || ''; b.disabled = it.ok === false; b.dataset.k = 'line:' + it.t; if (it.adj) b.__adj = d => { it.adj(d); again?.(); }; if (it.cap) { b.firstChild.textContent = ''; b.firstChild.append(...[].concat(it.cap).map(c => cap(c))); b.classList.add('info'); } b.onclick = () => { const did = it.run?.(); if (again && did !== false) again(); else if (did !== false) closeMenu(); }; } const c = make('button', '', 'close', P); rich(c, (input.device === 'pad' ? '{B} ' : '') + close); c.onclick = closeMenu;
}
export function closeMenu() { show($.panel, false); if (G.mode === 'menu') G.mode = 'play'; }
const PIECE = { foundation: 'Foundation', wall: 'Wall', doorway: 'Doorway', door: 'Locked door', roof: 'Roof', claim: 'Claim box', box: 'Claim box', crate: 'Crate', bed: 'Bed', bench: 'Workbench', light: 'Light', upgrade: 'Upgrade', repair: 'Repair', takeDown: 'Take down', rekey: 'Change the locks' };
/** Arrivals board: what happened while you were away. lines: [{when, what, bad}] */
export function report({ title, lines, close = 'Get up' }, done) {
  G.mode = 'menu'; const R = $.report; R.replaceChildren(); make('h2', '', '', R).textContent = title; const l = make('div', '', 'flaps', R); lines.slice(0, 9).forEach((q, i) => { const r = make('p', '', q.bad ? 'bad' : '', l); r.style.animationDelay = i * .09 + 's'; make('b', '', '', r).textContent = q.when || ''; make('span', '', '', r).textContent = q.what; });
  const b = make('button', '', 'close', R); rich(b, (input.device === 'pad' ? '{A} ' : '') + close); b.onclick = () => { show(R, false); G.mode = 'play'; done?.(); }; show(R, true);
}
