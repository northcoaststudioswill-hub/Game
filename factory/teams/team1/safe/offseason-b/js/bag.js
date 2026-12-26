// The bag. Tap to craft, tap to equip, tap to move. Owner: okafor.
// Every change goes through actions.js; this file only draws actor.inv and says why not.
import { G, on } from './state.js';
import { icon } from './icons.js';
import { nameOf, toast, closeMenu, prompt } from './hud.js';
import * as sfx from './audio.js';
import { rich } from './glyphs.js';
import { input } from './input.js';
let el, box = null, open = false, A = null, I = null, tip = '', tipBad = false, sig = '', near = null;
const mk = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; p.append(e); return e; };
export function init() {
  if (el) return; el = document.createElement('div'); el.id = 'bag'; el.hidden = true; document.body.append(el); el.addEventListener('pointerdown', e => e.stopPropagation());
  Promise.all([import('./actions.js'), import('./base.js')]).then(([a, b]) => { A = { ...a, loot: b.loot, store: b.store, drop: b.drop }; }).catch(e => console.error('bag', e)); import('./items.js').then(m => { I = m; }).catch(() => {});
  addEventListener('keydown', e => { if (e.repeat || G.mode === 'title') return; if (e.code === 'Tab' || e.code === 'KeyI' || e.code === 'KeyC') { e.preventDefault(); open ? closeBag() : G.mode === 'play' && openBag(); } else if (open && (e.code === 'Escape' || e.code === 'KeyE')) { e.preventDefault(); e.stopImmediatePropagation(); closeBag(); } }, true);
  on('openBox', b => openBag(b)); on('died', d => { if (d.actor === G.player) closeBag(); });
}
export function openBag(b = null) { if (G.player?.dead) return; box = b; open = true; tip = ''; sig = ''; G.mode = 'menu'; prompt(''); try { document.exitPointerLock?.(); } catch { /* fine */ } el.hidden = false; draw(); sfx.play?.('paper'); }
export function closeBag() { if (!open) return; open = false; box = null; el.hidden = true; closeMenu(); }
export const isOpen = () => open;
const say = (s, bad) => { tip = s || ''; tipBad = !!bad; };
const did = (r, good) => { if (typeof r === 'string') { say(r, true); sfx.play?.('no'); } else if (r === false) { say('Not now', true); sfx.play?.('no'); } else { say(good); sfx.play?.('click'); } sig = ''; draw(); };
function hold(id) { // into the hand, and onto the hot bar if it isn't there
  const p = G.player, k = I?.ITEMS[id]?.kind; if (['food', 'care'].includes(k)) return did(A.use(p, id), k === 'food' ? 'Eaten' : 'Patched up'); if (k === 'bag') { const r = A.use(p, id); if (r === true) { closeBag(); return toast('You will wake here'); } return did(r); }
  if (!['tool', 'gun'].includes(k)) { say(id.startsWith?.('tag:') ? 'Opens every door on that plot' : k === 'ammo' ? 'Loads by itself. R to reload' : k === 'charge' ? 'Stand at a wall or door to plant it' : 'For making things'); sig = ''; return draw(); } p.hot ||= [];
  if (!p.hot.includes(id)) { let i = [0, 1, 2, 3, 4, 5].find(n => !p.hot[n] || !(p.inv[p.hot[n]] > 0)); if (i === undefined) i = 5; p.hot[i] = id; }
  did(A.equip(p, id), nameOf(id) + ' in hand');
}
const USEFUL = new Set(['tool', 'gun', 'food', 'care', 'bag', 'charge']);
function cell(par, id, n, fn, cls = '') { const b = mk('button', 'cell ' + cls, par); b.dataset.k = (cls.includes('mine') ? 'mine:' : 'box:') + id; b.innerHTML = icon(id); mk('span', '', b).textContent = nameOf(id); if (n > 1) mk('b', '', b).textContent = n; b.onclick = fn; b.oncontextmenu = e => { e.preventDefault(); if (cls.includes('mine')) dropAll(id);; }; return b; }
function dropAll(id) { const p = G.player, n = p.inv[id]; if (!(n > 0) || id === 'rock') return; A.take(p, { [id]: n }); did(A.drop(p.x, p.z, { [id]: n }, { name: p.name, plot: p.plot, owner: p.id }), `${nameOf(id)} dropped`); }
/** X on a controller: take everything from a box, or drop what the focus is on. k is the focused thing, 'mine:wood'. */
export function padX(k) { if (box) el.querySelector('.all')?.click(); else if (k.startsWith('mine:')) dropAll(k.slice(5)); }
function draw() {
  if (!open || !A || !I) { if (open) setTimeout(draw, 100); return; } const p = G.player, top = [...el.querySelectorAll('.col')].map(c => c.scrollTop); el.replaceChildren();
  const board = mk('div', 'board' + (box ? ' withbox' : ''), el), left = mk('div', 'col have', board), right = mk('div', 'col make', board);
  if (box) { const h = mk('h2', '', left); h.textContent = box.k === 'pack' && box.name ? box.owner === p.id ? 'Your pack' : `${box.name}'s pack` : box.k === 'claim' ? 'Claim box: feeds the base' : box.k === 'crate' ? 'Crate' : box.k === 'hold' ? 'Ferry hold' : 'Lost property'; const g = mk('div', 'grid', left), ids = Object.keys(box.inv || {}).filter(i => box.inv[i] > 0);
    if (!ids.length) mk('p', 'none', g).textContent = 'Empty'; for (const id of ids) cell(g, id, box.inv[id], () => did(A.loot(p, box, id), '+ ' + nameOf(id)), 'theirs'); }
  const hold2 = box ? right : left; mk('h2', '', hold2).textContent = 'You carry'; const g = mk('div', 'grid', hold2), mine = Object.keys(p.inv).filter(i => p.inv[i] > 0).sort((a, b) => rank(a) - rank(b)); if (!mine.length) mk('p', 'none', g).textContent = 'Nothing. There is a rock by your feet.';
  for (const id of mine) cell(g, id, p.inv[id], () => box && box.k !== 'pack' ? did(A.store(p, box, id, p.inv[id]), nameOf(id) + ' stored') : hold(id), 'mine' + (id === p.weapon ? ' on' : '') + (USEFUL.has(I.ITEMS[id]?.kind) ? '' : ' raw'));
  if (!box) recipes(p, right);
  const f = mk('div', 'foot', board), s = mk('p', tipBad ? 'bad' : '', f); if (tip) s.textContent = tip; else rich(s, input.device === 'pad' ? (box ? '{A} move it  {X} take all' : '{A} hold, eat or make  {X} drop') : input.device === 'touch' ? (box ? 'Tap a thing to move it' : 'Tap to hold, eat or make') : (box ? 'Click a thing to move it' : 'Click to hold, eat or make. Right click drops')); const keep = box && ['crate', 'claim'].includes(box.k);
  if (box && Object.values(box.inv || {}).some(n => n > 0)) { const b = mk('button', 'all', f); b.textContent = 'Take all'; b.onclick = () => { did(A.loot(p, box), 'All of it'); if (!keep) closeBag(); }; }
  const x = mk('button', 'close', f); rich(x, input.device === 'touch' ? 'Close' : input.device === 'pad' ? '{B} Close' : '{bag} Close'); x.onclick = closeBag; [...el.querySelectorAll('.col')].forEach((c, i) => { c.scrollTop = top[i] || 0; });
}
function recipes(p, right) {
  mk('h2', '', right).textContent = 'Make'; const m = mk('div', 'recipes', right), ids = Object.keys(I.RECIPES), ok = id => { const r = A.canCraft(p, id); return r === true || (r && typeof r !== 'string'); }; ids.sort((a, b) => ok(b) - ok(a));
  for (const id of ids) { const R = I.RECIPES[id], can = ok(id), b = mk('button', 'recipe' + (can ? ' can' : ''), m); b.dataset.k = 'make:' + id; b.innerHTML = icon(id); const t = mk('span', 'nm', b); t.textContent = nameOf(id) + (R.n > 1 ? ` x${R.n}` : ''); const c = mk('span', 'cost', b); for (const q in R.need) { const s = mk('i', (p.inv[q] || 0) >= R.need[q] ? '' : 'short', c); s.innerHTML = icon(q); s.append(R.need[q]); } if (R.bench) mk('em', '', c).textContent = 'at a bench';
    b.onclick = () => { const r = A.craft(p, id); did(r, nameOf(id) + ' made'); }; }
}
const KIND = { tool: 0, gun: 1, ammo: 2, care: 3, food: 4, bag: 5, charge: 5, tag: 6, mat: 7 }, rank = id => (KIND[String(id).startsWith('tag:') ? 'tag' : I.ITEMS[id]?.kind] ?? 8) * 100 + String(id).charCodeAt(0) - 97;
let acc = 0; export function update(dt) { if (!open) return; acc += dt; if (acc < .25) return; acc = 0; const s = JSON.stringify([G.player.inv, box?.inv, G.player.weapon, input.device]); if (sig && s !== sig) draw(); sig = s; if (G.player.dead) closeBag(); if (box && Math.hypot(box.x - G.player.x, box.z - G.player.z) > 5) { toast('Too far from it'); closeBag(); } }
export { near };
