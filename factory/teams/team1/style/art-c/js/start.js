// Title, first minute and the end of a life. Owner: okafor.
import { G, on, emit, clamp } from './state.js';
import { goal, toast, mark, nameOf, report } from './hud.js';
import { pressSign, screw, drawBulb, bulbWord, CREAM, NAVY } from './sign.js';
import { input, clearInput } from './input.js';
import * as save from './save.js';
import * as player from './player.js';
import { give } from './actions.js';
import { POI } from './state.js';
import { heightAt } from './nav.js';
const T = document.getElementById('title'); let sign = null, dead = null, step = 0, go = null, desk = null;
const mk = (t, c, p, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; p.append(e); return e; };
export function init() {
  if (sign) return; T.replaceChildren(); const roof = mk('div', 'roofsign', T), h = mk('h1', '', roof, 'Off Season'); h.className = 'vh'; sign = mk('canvas', '', roof); sign.setAttribute('aria-hidden', 'true');
  desk = mk('div', 'desk', T); go = mk('button', 'go', desk, 'Wake up'); go.id = 'start'; go.onclick = start;
  mk('p', '', desk, 'The colony shut. You are still here, and so are seven bots who play by your rules and want your things.');
  addEventListener('keydown', e => { if (G.mode === 'title' && (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') start(); if (G.mode === 'dead' && dead && performance.now() - dead.at > 1200 && /Enter|Space/.test(e.code) && document.activeElement?.tagName !== 'BUTTON') dead.go(); });
  addEventListener('resize', () => { word = null; });
  on('died', d => { if (d.actor === G.player) sheet(d); }); on('hit', d => { if (d.target === G.player && d.dmg > 0) last = { ...d, t: G.t, stam: G.player.stam }; }); on('gathered', d => { if (d.actor === G.player) { did.hit = 1; } }); on('crafted', d => { if (d.actor === G.player) did[d.item] = 1; }); on('placed', d => { if (d.actor === G.player) did['p:' + (d.piece?.k || '')] = 1; });
}
export function start() { if (G.mode !== 'title') return; T.classList.add('gone'); setTimeout(() => { T.hidden = true; }, 700); G.mode = 'play'; clearInput(); if (hourWas === 'none') delete window.__hour; else window.__hour = hourWas; emit('start', {});
  const A = save.away; if (A.ms > 5 * 60e3 && A.lines.length) { const h = A.ms / 36e5, ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? m + ' min' : Math.round(m / 60) + ' h'; }; report({ title: `You were gone ${h < 1 ? Math.round(h * 60) + ' minutes' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`, lines: A.lines.slice(-9).map(l => ({ when: ago(l.t), what: l.s, bad: /broke|took|stole|lost|rot|fell|raid|empty/i.test(l.s) })) }); } }
// the picture behind the sign: dusk over the colony, lights on, nobody home
let hourWas = null; function postcard(t) {
  if (hourWas === null) { hourWas = window.__hour ?? 'none'; window.__hour = .655; } const v = innerWidth < 640 ? [-84, 5, 78, -104, 24, 12] : [-66, 6, 66, -98, 25, 12], c = G.camera, s = Math.sin(t * .05) * 5;
  c.position.set(v[0] + s, Math.max(v[1], heightAt(v[0] + s, v[2]) + 3), v[2]); c.lookAt(v[3], v[4], v[5]);
}
let offered = false; function offerSaved() { if (offered || save.fresh) return; offered = true; go.textContent = 'Carry on'; const n = mk('button', 'again', desk, 'Start again'); go.after(n); let sure = 0; n.onclick = () => { if (sure++) { save.wipe(); location.reload(); } else n.textContent = 'Lose everything? Press again'; }; }
function respawn(bed) { const p = G.player, at = bed && p.bed || POI.shore; player.spawn(at.x + (bed ? .8 : 0), at.z, Math.PI); p.dead = false; if (!p.inv.rock) give(p, { rock: 1 }); p.food = Math.max(p.food || 0, 50); p.cold = 0; if (!p.weapon || !p.inv[p.weapon]) p.weapon = 'rock'; }

// the hotel's roof sign: every letter is bulbs, some letters are losing the argument
let word = null, last = null; const did = {};
function drawSign(t) {
  const W = Math.min(innerWidth - 24, 1060), two = innerWidth < 640, H = two ? W * .72 : W * .235, d = Math.min(2, devicePixelRatio || 1), gap = two ? 9.5 : W / 82;
  if (!word || word.W !== W) { sign.width = W * d; sign.height = H * d; sign.style.width = W + 'px'; sign.style.height = H + 'px'; const pad = gap * 1.6; const A = two ? [...bulbWord('OFF', W * .72 | 0, H * .4 | 0, gap).map(b => ({ ...b, x: b.x + W * .14, y: b.y + H * .05 })), ...bulbWord('SEASON', W - pad * 2 | 0, H * .4 | 0, gap * .8).map(b => ({ ...b, x: b.x + pad, y: b.y + H * .55, n: b.n + 3 }))] : bulbWord('OFF SEASON', W - pad * 2 | 0, H - pad * 2.4 | 0, gap).map(b => ({ ...b, x: b.x + pad, y: b.y + pad * 1.2, n: b.n > 3 ? b.n - 1 : b.n })); word = { W, H, A, r: gap * .34 }; for (const b of A) { b.dead = Math.random() < .045; b.ph = Math.random() * 9; } }
  const c = sign.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, word.H);
  c.strokeStyle = 'rgba(16,22,26,.92)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 14; i++) { const x = i / 14 * W; c.moveTo(x, 0); c.lineTo(x, word.H); } for (const y of two ? [.03, .47, .53, .98] : [.05, .5, .96]) { c.moveTo(0, y * word.H); c.lineTo(W, y * word.H); } c.stroke();
  for (const b of word.A) { let k = 1; const f = Math.sin(t * 13 + b.n * 7) * Math.sin(t * 2.3 + b.n * 3.1); if (b.n === 1) k = f > -.55 ? 1 : .12; else if (b.n === 6) k = f > .82 ? .8 : .05; else if (b.n === 8) k = Math.sin(t * .9) > .8 ? (Math.random() > .5 ? 1 : .1) : 1; if (b.dead) k = 0; if (t < 1) k *= clamp(t * 11 - b.n * .8) * (Math.random() > .15 ? 1 : .2); drawBulb(c, b.x, b.y, word.r, b.n < 3 ? 'red' : 'warm', k * (.9 + .1 * Math.sin(t * 30 + b.ph))); }
}
// first minute: one line at a time, gone as soon as you have done it
const have = i => G.player.inv?.[i] || 0, STEPS = [
  { say: () => 'Hit a trunk. Aim at the bright crack', done: () => did.hit || have('wood') > 0 || have('fibre') > 0 || have('stone') > 0 },
  { say: () => { const n = need('hatchet'); return n ? `Hatchet: ${n}` : (G.touch ? 'Open your bag and make a hatchet' : 'Tab, then make a hatchet'); }, done: () => did.hatchet || ['hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle'].some(have), k: () => part('hatchet') },
  { say: () => { const n = need('bag'); return n ? `Sleeping bag: ${n}` : 'Make a sleeping bag. You wake where it lies'; }, done: () => did.bag || did['p:bag'] || did['p:bed'] || G.player.bed, k: () => part('bag') },
  { say: () => G.touch ? 'Press the house key. Put down a foundation' : 'B to build. Put down a foundation', done: () => did['p:foundation'] },
  { say: () => 'Four walls, one with a door. Then a roof', done: () => did['p:door'] },
  { say: () => 'Claim box inside. It keeps others from building, and it eats upkeep', done: () => did['p:claim'] || did['p:box'] }];
let R = null; import('./items.js').then(m => { R = m.RECIPES; }).catch(() => {});
const need = id => { const q = R?.[id]?.need; if (!q) return ''; return Object.keys(q).filter(i => have(i) < q[i]).map(i => `${have(i)} of ${q[i]} ${nameOf(i).toLowerCase()}`).join(', '); }, part = id => { const q = R?.[id]?.need; if (!q) return 0; const k = Object.keys(q); return k.reduce((s, i) => s + Math.min(1, have(i) / q[i]), 0) / k.length; };
let lt = 0; export function update(dt, real = dt) {
  if (G.mode === 'title') { lt += real; if (sign) { drawSign(lt); offerSaved(); } postcard(lt); return; }
  if (G.mode === 'play') { while (step < STEPS.length && STEPS[step].done()) step++; const s = STEPS[step]; goal(s ? s.say() : '', s?.k?.() || 0); } else goal('');
}
const MOVE = { rock: 'rock', hatchet: 'hatchet', pick: 'pick', spear: 'spear', cutter: 'arc cutter', maul: 'maul', boltgun: 'bolt gun', pipegun: 'pipe gun', rifle: 'rail rifle', none: 'bare hands' };
function why(d) {
  const by = d.by || d.from || last?.attacker, hit = last && G.t - last.t < 1.5 ? last : null, p = G.player; const hunger = d.how === 'hunger' || (!d.how && (p.food ?? 1) <= 0); if (!by || by === p) return [hunger ? 'Hunger' : 'Cold', hunger ? 'Eat when the sign turns red.' : 'Stay by a light or under a roof at night.'];
  const who = by.name || nameOf(by.kind), what = MOVE[by.weapon], n = hit ? Math.round(hit.dmg) : 0, since = p.dodgeAt != null ? G.t - p.dodgeAt : 99; const roll = since < .8 && since > .3 ? `You rolled ${Math.round((since - .3) * 1000)} ms early.` : p.stam <= 5 ? 'No breath left to roll.' : hit?.heavy ? 'A heavy blow. Roll as it falls, not before.' : 'You did not roll.';
  return [`${who}${what ? ', ' + what : ''}${n ? ', ' + n : ''}`, /gun|rifle/.test(by.weapon || '') ? 'Shot. Put a wall between you.' : roll];
}
function sheet(d) {
  G.mode = 'dead'; const [who, how] = why(d), old = document.getElementById('lifeguard'); old?.remove(); const el = document.createElement('div'); el.id = 'lifeguard'; document.body.append(el); const w = Math.min(620, innerWidth - 28), h = w < 460 ? 330 : 310;
  const cv = pressSign(w, h, { S: 1.5, wear: .42, paint: (x, y) => y < 74 ? [196, 58, 34] : CREAM, cut: q => { for (const [x, y] of [[13, 13], [w - 13, 13], [13, h - 13], [w - 13, h - 13]]) screw(q, x, y, 4); q.fillRect(0, 73, w, 1.6); } }); cv.style.cssText = `width:${w}px;height:${h}px`; const s = mk('div', 'plate', el); s.style.cssText = `width:${w}px;height:${h}px`; s.append(cv); mk('h2', '', s, 'No lifeguard on duty');
  mk('p', 'who', s, who); mk('p', '', s, how); const inv = d.box?.inv || {}, ks = Object.keys(inv).filter(i => inv[i] > 0); mk('p', '', s, ks.length ? `Everything you carried is in one pack where you fell: ${ks.slice(0, 4).map(i => `${inv[i]} ${nameOf(i).toLowerCase()}`).join(', ')}${ks.length > 4 ? ' and more' : ''}. Your key is in it.` : 'You carried nothing. Nothing is lost.');
  const row = mk('div', 'row', el), go = bed => () => { if (performance.now() - dead.at < 700) return; el.remove(); dead = null; G.mode = 'play'; clearInput(); respawn(bed); emit('respawn', { bed }); if (d.box) mark('pack', d.box.x, (d.box.y || 0) + 1.2, d.box.z, 'Your pack'); };
  const bed = !!G.player.bed; if (bed) mk('button', 'go', row, 'Wake in your bed').onclick = go(true); mk('button', bed ? 'again' : 'go', row, 'Wake on the shore').onclick = go(false); dead = { at: performance.now(), go: go(bed) }; pack = d.box?.id;
}
let pack = null; on('looted', d => { if (d.actor === G.player && pack && d.box?.id === pack) { mark('pack'); pack = null; toast('Got it back'); } });
export { NAVY, input };
