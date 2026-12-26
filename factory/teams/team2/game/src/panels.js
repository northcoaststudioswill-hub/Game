// Owner: Fitzgerald. The maintenance terminal: site report, locker, coolant well, a neighbour's last log, your account.
import { G, on } from './state.js';
import { el, glyph } from './hud.js';
import { outlook, boneIn, LOCKER_CAP } from './settle.js';
import { price, ago } from './ledger.js';
import { HOMES } from './history.js';
import { MAP } from './map.js';
import * as base from './base.js';
import * as V from './survival.js';
import * as net from './net.js';
import { touchSave } from './save.js';

let wrap, page, dirty = false, shown = null;
export function initPanels() {
  wrap = el('div', 'sheet', null, document.getElementById('hud'));
  wrap.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === wrap) V.closePanel(); });
  on('panel', () => { dirty = true; }); on('report', () => { if (G.ui.panel === 'report') dirty = true; }); on('fed', () => { dirty = true; });
}
const h = (t) => el('h2', '', t, page), para = (t, c = '') => el('p', c, t, page);
function line(left, right, fn, off) {
  const r = el('div', 'line', null, page), l = el('div', 'l', null, r); if (typeof left === 'string') l.textContent = left; else l.append(...left);
  if (right) { const b = el('button', 'act', null, r); if (typeof right === 'string') b.textContent = right; else b.append(...right); b.disabled = !!off; b.addEventListener('click', () => { fn(); dirty = true; }); } return r;
}
const two = (a, b) => [el('strong', '', a), el('small', '', b)];
const cost = (g, b) => { const o = []; if (g) o.push(glyph('glass'), el('span', '', String(g))); if (b) o.push(glyph('bone'), el('span', '', String(b))); return o; };
const hours = (n) => !Number.isFinite(n) ? 'for as long as you like' : n < 1 ? 'for less than an hour' : n < 48 ? `for ${Math.round(n)} hours` : `for ${Math.round(n / 24)} days`;
const debts = (pay) => { const now = Date.now(); for (const d of [...G.save.debts].sort((a, b) => a.at - b.at)) { const c = price(d, now); line(two(d.name, `Stripped ${ago(now - d.at)}`), pay ? ['Pay ', ...cost(c)] : cost(c), () => V.payDebt(d), !pay || G.save.glass < c).classList.add('debt'); } };

const DRAW = {
  report() {
    const r = G.report; if (!r) return V.closePanel();
    h(r.away < 5400000 ? 'While you were away' : `${Math.round(r.away / 3600000)} hours unattended`);
    if (r.had) { const m = el('div', 'stand', null, page); for (let i = 0; i < r.had; i++) el('i', i < r.left ? 'up' : '', null, m); el('span', '', r.left ? `${r.left} of ${r.had} standing` : 'Nothing left standing', m); }
    for (const l of r.lines) { const e = el('div', 'entry ' + l.tone, null, page); el('span', 'when', l.when, e); el('span', '', l.text, e); }
  },
  locker() {
    const b = G.save.base; if (!b?.structs.length) return V.closePanel(); const o = outlook(b, base.myStatics()), s = G.save, room = Math.ceil(LOCKER_CAP - boneIn(b));
    h('Your ground');
    para(o.perHour && o.bone < 0.5 ? 'The locker is empty. Your walls are bleaching now.' : o.perHour ? `${Math.floor(o.bone)} composite in the locker. It patches the sun damage ${hours(o.hours)}.` : `${Math.floor(o.bone)} composite in the locker, and nothing yet for it to patch.`);
    if (o.first) para(`${o.bone < 0.5 ? '' : 'After that your walls bleach. '}The ${o.first.kind} with ${Math.round(o.first.exposure * 100)}% sun goes first, in ${o.first.fallsIn < 1.5 ? 'about an hour' : Math.round(o.first.fallsIn) + ' hours'}. Walls that shade each other last up to five times longer.`, 'quiet');
    line(two('Stock the locker', `You carry ${s.bone} composite`), ['Put in ', ...cost(0, Math.min(5, s.bone, room) || 5)], () => base.feedLocker(5), !s.bone || room <= 0);
    if (s.bone > 5 && room > 5) line(two('All of it', `Room for ${room}`), ['Put in ', ...cost(0, Math.min(s.bone, room))], () => base.feedLocker(999));
    line(two('Glass, safe from your own death', `${s.lockGlass} kept here`), s.glass ? ['Leave ', ...cost(s.glass)] : ['Take ', ...cost(s.lockGlass)], () => V.stash(s.glass ? 1 : -1), !s.glass && !s.lockGlass);
    const r = line(two('Name on the locker', 'Other players see it'), null), i = el('input', '', null, r); i.maxLength = 16; i.value = s.name; i.setAttribute('aria-label', 'Your name'); i.addEventListener('change', () => { const v = i.value.replace(/[^\p{L}\p{N} '-]/gu, '').trim(); if (v) { s.name = v; G.net.name = v; if (s.base) s.base.name = v; touchSave(); net.publish(); } i.value = s.name; });
  },
  well(id) {
    const s = G.save, w = MAP.wells.find((q) => q.id === id), c = V.levelCost();
    h(w?.name || 'Coolant well'); para(`Suit topped up. ${s.glass} glass in hand. Everything you put down is walking again.`, 'quiet');
    for (const [k, l] of Object.entries(V.LEVELS)) line(two(`${l.name} ${s.lvl[k] + 1}`, l.note), cost(c), () => V.levelUp(k), s.glass < c);
    for (const [k, d] of Object.entries(V.HEAD)) { const own = s.heads.includes(k); line(two(d.name, d.note), s.head === k ? 'In your hand' : own ? 'Take it' : cost(d.glass, d.bone), () => V.takeHead(k), s.head === k || (!own && (s.glass < d.glass || s.bone < d.bone))); }
    if (s.debts.length) { el('h3', '', 'Clear your account', page); debts(true); }
  },
  note({ id, first }) { const n = HOMES.find((q) => q.id === id); if (!n) return V.closePanel(); h(n.title); for (const t of n.note) para(t); para(`Last log of ${n.who}, landing crew.`, 'sum'); if (first) para('There was something under the lid: 4 composite and 6 glass.', 'found'); },
  ledger() {
    const s = G.save; h('What you owe');
    if (s.debts.length) { para('They walk in during the Glare, three at a time. Put one down and it is over, or pay at a coolant well.', 'quiet'); debts(false); } else para('Nobody. Strip a suit and that changes.');
    para(`${s.buried} signed off, ${s.stripped} stripped. ${G.net.online ? (G.peers.length ? `${G.peers.length} out here with you.` : 'Nobody else is out here just now.') : 'Playing alone.'}`, 'sum');
    if (!G.input.touch) { el('h3', '', 'Controls', page); for (const [a, b] of [['Cut, heavy cut', 'J, K or the mouse'], ['Dodge', 'Space'], ['Coolant shot, in shade', 'R'], ['Lock on', 'Q'], ['Build', 'B']]) { const r = line(a, null); el('span', 'keys', b, r); } }
  },
};
export function drawPanel() {
  const p = G.ui.panel; if (!dirty && p === shown) return;
  const same = p === shown; dirty = false; shown = p; wrap.classList.toggle('on', !!p); if (!p) { wrap.replaceChildren(); return; }
  const at = same && page ? page.scrollTop : 0, hold = el('div', 'cast'); hold.style.setProperty('--sx', (G.sun.dx * 18).toFixed(1) + 'px'); hold.style.setProperty('--sy', (G.sun.dy * 12).toFixed(1) + 'px');
  page = el('div', 'plate ' + p, null, hold); DRAW[p]?.(G.ui.arg); if (G.ui.panel !== p) return;
  const b = el('button', 'leave', 'Close', el('div', 'bar', null, page)); b.addEventListener('click', V.closePanel);
  wrap.replaceChildren(hold); page.scrollTop = at;
}
