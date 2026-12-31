// Title, first thirty seconds and the end of a life. Owner: fitzgerald (from okafor's).
import { G, W, on, emit, clamp } from './state.js';
import { goal, toast, mark, nameOf, report, menu, closeMenu, hint } from './hud.js';
import { pressSign, screw, drawBulb, bulbWord, CREAM, NAVY } from './sign.js';
import * as pad from './gamepad.js';
import { openOptions } from './options.js';
import { rich } from './glyphs.js';
import { input, clearInput, consume, press } from './input.js';
import * as audio from './audio.js';
import * as save from './save.js';
import * as player from './player.js';
import { give } from './actions.js';
import { POI } from './state.js';
import { heightAt } from './nav.js';
import { aboard } from './rope.js';
import * as tripclock from './tripclock.js';
import { PLOTS } from './state.js';
const T = document.getElementById('title'); let sign = null, dead = null, step = 0, go = null, desk = null, helpP = null;
const mk = (t, c, p, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; p.append(e); return e; };
export function init() {
  if (sign) return; tripclock.init(); T.replaceChildren(); const roof = mk('div', 'roofsign', T), h = mk('h1', '', roof, 'Last Call'); h.className = 'vh'; sign = mk('canvas', '', roof); sign.setAttribute('aria-hidden', 'true');
  desk = mk('div', 'desk', T); go = mk('button', 'go', desk, 'Run for it'); go.id = 'start'; go.onclick = start;
  helpP = mk('p', 'pads', desk); mk('p', '', desk, 'One ferry, eight cabins, and it leaves without you. The other seven are bots, and they have already started running.');
  addEventListener('keydown', e => { if (G.mode === 'title' && (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') start(); if (G.mode === 'dead' && dead && performance.now() - dead.at > 1200 && /Enter|Space/.test(e.code) && document.activeElement?.tagName !== 'BUTTON') dead.go(); });
  addEventListener('resize', () => { word = null; });
  on('died', d => { if (d.actor === G.player) sheet(d); }); on('hit', d => { if (d.target === G.player && d.dmg > 0) last = { ...d, t: G.t, stam: G.player.stam }; }); on('gathered', d => { if (d.actor === G.player) { did.hit = 1; } }); on('crafted', d => { if (d.actor === G.player && d.item !== 'bag') did[d.item] = 1; }); on('placed', d => { if (d.actor === G.player) did['p:' + (d.piece?.k || '')] = 1; });
}
export function start() { if (G.mode !== 'title') return; T.classList.add('gone'); audio.unlock?.(); setTimeout(() => { if (audio.debug?.ctx?.state !== 'running' && input.device === 'pad') toast('Browsers keep sound off until one click or key press', 6); }, 1500); setTimeout(() => { T.hidden = true; }, 700); G.mode = 'play'; clearInput(); if (hourWas === 'none') delete window.__hour; else window.__hour = hourWas; emit('start', { fresh: save.fresh });
  const A = save.away; if (A.ms > 5 * 60e3 && A.lines.length) { const h = A.ms / 36e5, ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? m + ' min' : Math.round(m / 60) + ' h'; }; report({ title: `You were gone ${h < 1 ? Math.round(h * 60) + ' minutes' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`, lines: A.lines.slice(-9).map(l => ({ when: ago(l.t), what: l.s, bad: /broke|took|stole|lost|rot|fell|raid|empty/i.test(l.s) })) }); } }
// the picture behind the sign: dusk over the colony, lights on, nobody home
let hourWas = null; function postcard(t) {
  if (hourWas === null) { hourWas = window.__hour ?? 'none'; window.__hour = .655; } const c = G.camera, narrow = innerWidth < innerHeight, x = Math.sin(t * .06) * 4;
  c.position.set((narrow ? 1 : 5) + x * .4, 2.2, narrow ? -46 : -34); c.lookAt(0, narrow ? 7 : 5, 2);   // Abara's poster
}
let offered = false; function offerSaved() { if (offered || save.fresh) return; offered = true; go.textContent = 'Carry on'; const n = mk('button', 'again', desk, 'Start again'); go.after(n); let sure = 0; n.onclick = () => { if (sure++) { save.wipe(); location.reload(); } else n.textContent = 'Lose everything? Press again'; }; }
function respawn(bed) { const p = G.player, mine = PLOTS.find(q => q.n === p.plot) || { x: 9, z: 9 }, at = p.bed || mine; player.spawn(at.x + (p.bed ? .8 : 0), at.z, -Math.PI / 2); p.dead = false; if (!p.inv.rock) give(p, { rock: 1 }); p.food = Math.max(p.food || 0, 50); p.cold = 0; if (!p.weapon || !p.inv[p.weapon]) p.weapon = 'rock'; }

// the hotel's roof sign: every letter is bulbs, some letters are losing the argument
let word = null, last = null; const did = {};
function drawSign(t) {
  const W = Math.min(innerWidth - 24, 1060), two = innerWidth < 640, H = two ? W * .72 : W * .235, d = Math.min(2, devicePixelRatio || 1), gap = two ? 9.5 : W / 82;
  if (!word || word.W !== W) { sign.width = W * d; sign.height = H * d; sign.style.width = W + 'px'; sign.style.height = H + 'px'; const pad = gap * 1.6; const A = two ? [...bulbWord('LAST', W * .84 | 0, H * .4 | 0, gap * .9).map(b => ({ ...b, x: b.x + W * .08, y: b.y + H * .05 })), ...bulbWord('CALL', W - pad * 2 | 0, H * .4 | 0, gap * .9).map(b => ({ ...b, x: b.x + pad, y: b.y + H * .55, n: b.n + 4 }))] : bulbWord('LAST CALL', W - pad * 2 | 0, H - pad * 2.4 | 0, gap).map(b => ({ ...b, x: b.x + pad, y: b.y + pad * 1.2, n: b.n > 4 ? b.n - 1 : b.n })); word = { W, H, A, r: gap * .34 }; for (const b of A) { b.dead = Math.random() < .045; b.ph = Math.random() * 9; } }
  const c = sign.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, word.H);
  c.strokeStyle = 'rgba(16,22,26,.92)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 14; i++) { const x = i / 14 * W; c.moveTo(x, 0); c.lineTo(x, word.H); } for (const y of two ? [.03, .47, .53, .98] : [.05, .5, .96]) { c.moveTo(0, y * word.H); c.lineTo(W, y * word.H); } c.stroke();
  for (const b of word.A) { let k = 1; const f = Math.sin(t * 13 + b.n * 7) * Math.sin(t * 2.3 + b.n * 3.1); if (b.n === 1) k = f > -.55 ? 1 : .12; else if (b.n === 6) k = f > .82 ? .8 : .05; else if (b.n === 8) k = Math.sin(t * .9) > .8 ? (Math.random() > .5 ? 1 : .1) : 1; if (b.dead) k = 0; if (t < 1) k *= clamp(t * 11 - b.n * .8) * (Math.random() > .15 ? 1 : .2); drawBulb(c, b.x, b.y, word.r, b.n > 3 ? 'red' : 'warm', k * (.9 + .1 * Math.sin(t * 30 + b.ph))); }
}
// first minute: one line at a time, gone as soon as you have done it
const have = i => G.player.inv?.[i] || 0, sea = () => ['sea', 'arriving'].includes(G.trip?.phase), inBay = () => { const b = PLOTS.find(q => q.n === G.player.plot); return b && Math.abs(G.player.x - b.x) < 4.5 && Math.abs(G.player.z - b.z) < 4.5; };
const boxed = () => Object.values(W.boxes).find(q => q.k === 'crate' && q.plot === G.player?.plot), all = i => have(i) + (boxed()?.inv[i] || 0);
const HUNGRY = { say: () => have('ration') || have('meat') ? 'You are starving. {bag} Open your bag and eat' : 'You are starving. Barrels and crabs have food', k: () => 0 };
const STEPS = [
  { say: () => '', done: () => did.aboard || (aboard(G.player) && (did.aboard = 1)) },
  { say: () => 'Bay 14 is yours. Go and stand in it', done: () => did.bay || G.trip?.phase === 'docked' || up('doorway') || (inBay() && (did.bay = 1)) },
  { say: () => sea() ? 'You have a rock and an empty bay. Next stop, bring back stalk' : '{light} Hit a trunk for stalk. Aim at the bright crack', done: () => did.hit || have('wood') > 0 || have('fibre') > 0 || have('stone') > 0 },
  { say: () => { const n = need('hatchet'); return n ? `Hatchet: ${n}` : '{bag} Open your bag and make a hatchet'; }, done: () => did.hatchet || up('doorway') || (sea() && have('wood') >= 60) || ['hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle'].some(have), k: () => part('hatchet') },
  { say: () => `A cabin takes ${have('wood')} of ${left('wood')} stalk and ${have('scrap')} of ${left('scrap')} scrap. Barrels have scrap`, done: () => (have('wood') >= left('wood') && have('scrap') >= left('scrap')) || up('doorway'), k: () => Math.min(1, have('wood') / left('wood')) * .6 + Math.min(1, have('scrap') / left('scrap')) * .4 },
  { say: () => inBay() ? '{build} Build: put a doorway on the aisle side' : 'Carry it home to bay 14 and build', done: () => up('doorway') },
  { say: () => { const n = up('doorway', 1) + up('door', 1) + up('wall', 3); return `Doorway, door and three walls: ${n} of 5 up${short()}`; }, done: () => up('doorway', 1) + up('door', 1) + up('wall', 3) >= 5, k: () => (up('doorway', 1) + up('door', 1) + up('wall', 3)) / 5 },
  { say: () => `A roof keeps people from climbing in${short()}`, done: () => up('roof') },
  { say: () => `A crate. What you leave in it survives you${short()}`, done: () => up('crate') },
  { say: () => 'Somebody missed a boat, sooner or later. Then their door hangs open', done: () => did.robbed || up('bench') },
  { say: () => 'Workbench next. Guns, alloy and charges need one', done: () => up('bench') || have('pipegun') || have('rifle') },
  { say: () => `Pipe gun: ${need('pipegun') || 'you can make it now'}`, done: () => did.pipegun || have('pipegun') || have('rifle'), k: () => part('pipegun') },
  { say: () => 'The Captain has the horn. Beat him, and you choose who gets left', done: () => G.trip?.captain === false },
  { say: () => 'The cord hangs in the wheelhouse. Everybody hates whoever pulls it', done: () => did.horn }];
on('horn', d => { if (d?.by === G.player) did.horn = 1; }); on('looted', d => { if (d.actor === G.player && d.box?.plot && d.box.plot !== G.player.plot && d.box.k !== 'pack') did.robbed = 1; });
// what stands on your plot, and what the rest of one closed room still costs
let mine = {}; const recount = () => { mine = {}; for (const p of Object.values(W.pieces)) if (p.plot === G.player?.plot) mine[p.k] = (mine[p.k] || 0) + 1; }; for (const e of ['placed', 'pieceGone', 'loaded', 'start']) on(e, () => { recount(); setTimeout(recount, 0); });
const up = (k, n = 1) => Math.min(n, mine[k] || 0), ROOM = { doorway: 1, door: 1, wall: 3, roof: 1, crate: 1 };
const left = i => Object.entries(ROOM).reduce((s, [k, n]) => s + (n - up(k, n)) * (P[k]?.need?.[i] || 0), 0);
const short = () => { const w = left('wood') - have('wood'), c = left('scrap') - have('scrap'); return w > 0 || c > 0 ? `. Still to find: ${[w > 0 && `${w} stalk`, c > 0 && `${c} scrap`].filter(Boolean).join(', ')}` : ''; };
function bedded() { return did.bag || up('bed') || G.player.bed; }
function bagLine() { if (have('bag')) return '{bag} Lay your sleeping bag. You wake where it lies'; const n = need('bag'); return n ? `Sleeping bag: ${n}` : '{bag} Make a sleeping bag. You wake where it lies'; }
on('stored', d => { if (d.actor === G.player && d.box?.k === 'claim') did.fed = 1; });
on('loaded', () => { for (const p of Object.values(W.pieces)) if (p.plot === G.player.plot) did['p:' + p.k] = 1; did.aboard = did.bay = did.hit = 1; });
on('raid', d => { if (d.plot !== G.player?.plot || d.by === G.player) return; toast(`${d.by?.name || 'Somebody'} is breaking into your base`, 6); const q = d.piece; if (q) { mark('raid', q.x, (q.y || 0) + 1.8, q.z, 'Your base'); clearTimeout(raidT); raidT = setTimeout(() => mark('raid'), 45e3); } }); let raidT = 0;
on('pieceGone', d => { if (d.piece?.plot === G.player?.plot && d.by !== G.player && G.mode !== 'title') toast(`Your ${(nameOfPiece[d.piece.k] || d.piece.k)} is gone${d.by?.name ? '. ' + d.by.name : ''}`, 5); }); const nameOfPiece = { box: 'claim box', door: 'front door' };
on('rotted', d => { if (d.piece?.plot === G.player?.plot) toast('Your walls are rotting. Feed the claim box', 5); });
on('night', () => { if (G.mode === 'play') 0; });
on('elsewhere', d => menu({ title: 'Open in another window', note: 'Only one window can keep this world.', items: [{ t: 'Play in this one', run: d.back }] }));
/** Menu. The world does not stop for it, and says so. Left and right change a value; so does pressing it. */
let sure = 0; function pause() { sure = 0; sheet1(); }
function sheet1() {
  const seen = pad.status === 'ready' ? 'connected' : pad.status === 'blocked' ? 'this page is not allowed to read one' : 'none seen yet, press a button on it';
  menu({ title: 'Last Call', note: 'The boat does not wait while you read this. The other seven passengers are bots.', close: 'Back to it', again: sheet1, items: [
    { t: 'Controls', run: () => { controls(); return false; } }, { t: 'Options', run: () => { closeMenu(); openOptions(pause); return false; } }, { t: 'Controller', c: seen, run: () => false },
    { t: sure ? 'Press again to lose everything' : 'Start a new season', run: () => { if (sure++) { save.wipe(); location.reload(); } else sheet1(); return false; } }] });
}
function controls() {
  const P = input.device === 'pad' ? [['move', 'walk'], ['look', 'look'], ['light', 'strike, keep striking, fire'], ['heavy', 'heavy blow'], ['aim', 'aim a gun, or hold on to a target'], ['dodge', 'roll'], ['use', 'use, open, search'], ['heal', 'patch up, or reload'], ['bag', 'bag and making things'], ['build', 'build'], ['wheel', 'hold: choose what you hold'], ['slots', 'next thing in hand'], ['lock', 'lock on'], ['sprint', 'run']]
    : [['move', 'walk'], ['sprint', 'run'], ['light', 'strike, hold to keep striking'], ['heavy', 'heavy blow, or aim a gun'], ['dodge', 'roll'], ['lock', 'lock on'], ['use', 'use, open, search'], ['bag', 'bag and making things'], ['slots', 'what you hold'], ['heal', 'patch up, or reload'], ['build', 'build']];
  menu({ title: 'Controls', note: '', close: 'Back to it', again: controls, items: P.map(([c, t]) => ({ t: c, cap: c, c: t, run: () => false })) });
}
const clockTo = ms => { const q = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
function ferryLine() { // the one appointment everybody keeps
  const left = (W.ferry?.next || 0) - Date.now(), at = POI.pad; if (G.ferry === 'down') { mark('ferry', at.x, 6, at.z, 'Freight ferry'); return 'The ferry is down. Its hold is open to anybody'; }
  if (left > 0 && left < 75e3) { mark('ferry', at.x, 6, at.z, 'Ferry pad'); return `Freight ferry lands in ${clockTo(left)}`; } mark('ferry'); return '';
}
let P = {}; import('./base.js').then(m => { P = m.PIECES; }).catch(() => {});
let R = null; import('./items.js').then(m => { R = m.RECIPES; }).catch(() => {});
const need = id => { const q = R?.[id]?.need; if (!q) return ''; return Object.keys(q).filter(i => have(i) < q[i]).map(i => `${have(i)} of ${q[i]} ${nameOf(i).toLowerCase()}`).join(', '); }, part = id => { const q = R?.[id]?.need; if (!q) return 0; const k = Object.keys(q); return k.reduce((s, i) => s + Math.min(1, have(i) / q[i]), 0) / k.length; };
// the fight, taught once, when somebody who means it is close
let taughtT = 0, rollAt = -99, rollEnd = .36, lastAct = null; function teach(dt) {
  const c = G.player?.act; if (c !== lastAct) { lastAct = c; if (c?.name === 'roll' || c?.name === 'backstep') { rollAt = G.t; rollEnd = c.i1 || .36; if (taughtT > 0) { G.flags.fight = 1; hint(''); } } }
  if (G.flags.fight || G.mode !== 'play' || !G.player) return; const p = G.player, near = G.enemies.some(e => !e.dead && !e.hidden && !e.passive && e.team !== p.team && (e.kind !== 'bot' || (e.state === 'fight' && e.foe === p)) && e.kind !== 'grazer' && e.role !== 'grazer' && Math.hypot(e.x - p.x, e.z - p.z) < 8);
  if (near && !['horn', 'leaving'].includes(G.trip?.phase)) { taughtT += dt; hint('{lock} locks on  {dodge} rolls  {heavy} hits hard'); } else hint(''); if ( p.target && taughtT > 4 || taughtT > 14) { G.flags.fight = 1; hint(''); }
}
let lt = 0; export function update(dt, real = dt) {
  tripclock.update(dt);
  if (G.mode === 'title') { lt += real; if (sign) { drawSign(lt); offerSaved(); rich(helpP, input.device === 'touch' ? '' : pad.status === 'ready' ? (input.device === 'pad' ? '{A} Press A' : 'Press Enter, or A on the controller') : 'Press Enter'); } postcard(lt); return; }
  teach(dt); if (G.mode === 'play' && !G.building) { if (consume('menu')) pause(); else if (consume('help')) controls(); }
  if (G.mode === 'play') { step = STEPS.findIndex(q => !q.done()); if (step === 0 && G.trip && !['horn', 'leaving'].includes(G.trip.phase) && !sea()) step = 2; const s = !aboard(G.player) && G.trip?.phase !== 'docked' ? null : (G.player.food ?? 99) < 22 ? HUNGRY : STEPS[step], f = ''; goal(f || (s ? s.say() : ''), f ? 0 : s?.k?.() || 0); } else goal('');
}
const MOVE = { rock: 'rock', hatchet: 'hatchet', pick: 'pick', spear: 'spear', cutter: 'arc cutter', maul: 'maul', boltgun: 'bolt gun', pipegun: 'pipe gun', rifle: 'rail rifle', none: 'bare hands' };
const NAMES = { crab: 'Shore crab', spitter: 'Spitter crab', stalker: 'Stalker', grazer: 'Grazer', guard: 'Boat crew', gunner: 'Boat crew', porter: 'Boat crew', boss: 'The Captain', captain: 'The Captain', firsthome: 'The Captain' };
function why(d) {
  const by = d.by || d.from || last?.attacker, hit = last && G.t - last.t < 1.5 ? last : null, p = G.player; const hunger = d.how === 'hunger' || (!d.how && (p.food ?? 1) <= 0); if (!by || by === p) return [hunger ? 'Hunger' : 'Cold', hunger ? 'Eat when the sign turns red.' : 'Stay by a light or under a roof at night.'];
  const who = (by.name && !NAMES[by.name] ? by.name : '') || NAMES[by.role] || NAMES[by.kind] || 'Something', what = MOVE[by.weapon], n = hit ? Math.round(hit.dmg) : 0, since = G.t - rollAt, late = since - rollEnd; const roll = since < .9 && late > 0 ? `You rolled ${Math.round(late * 1000)} ms early.` : since < 2.5 && since >= .9 ? 'You rolled, but well before the blow.' : p.stam <= 5 ? 'No breath left to roll.' : hit?.heavy ? 'A heavy blow, and no roll.' : 'You did not roll.';
  return [`${who}${what ? ', ' + what : ''}${n ? ', ' + n : ''}`, /gun|rifle/.test(by.weapon || '') ? 'Shot. Put a wall between you.' : roll];
}
function sheet(d) {
  G.mode = 'dead'; const [who, how] = why(d), old = document.getElementById('lifeguard'); old?.remove(); const el = document.createElement('div'); el.id = 'lifeguard'; document.body.append(el); const w = Math.min(620, innerWidth - 28), h = w < 460 ? 330 : 310;
  const cv = pressSign(w, h, { S: 1.5, wear: .42, paint: (x, y) => y < 74 ? [196, 58, 34] : CREAM, cut: q => { for (const [x, y] of [[13, 13], [w - 13, 13], [13, h - 13], [w - 13, h - 13]]) screw(q, x, y, 4); q.fillRect(0, 73, w, 1.6); } }); cv.style.cssText = `width:${w}px;height:${h}px`; const s = mk('div', 'plate', el); s.style.cssText = `width:${w}px;height:${h}px`; s.append(cv); mk('h2', '', s, 'No lifeguard on duty');
  mk('p', 'who', s, who); mk('p', '', s, how); const inv = d.box?.inv || {}, ks = Object.keys(inv).filter(i => inv[i] > 0); mk('p', '', s, ks.length ? `Everything you carried is in one pack where you fell: ${ks.slice(0, 4).map(i => `${inv[i]} ${nameOf(i).toLowerCase()}`).join(', ')}${ks.length > 4 ? ' and more' : ''}. Whoever takes the key tag can open your door.` : 'You carried nothing. Nothing is lost.');
  const row = mk('div', 'row', el), go = bed => () => { if (performance.now() - dead.at < 700) return; el.remove(); dead = null; G.mode = 'play'; clearInput(); respawn(bed); emit('respawn', { bed }); if (d.box) mark('pack', d.box.x, (d.box.y || 0) + 1.2, d.box.z, 'Your pack'); };
  const bed = !!G.player.bed; if (bed) mk('button', 'go', row, 'Wake in your bed').onclick = go(true); mk('button', bed ? 'again' : 'go', row, 'Wake in bay 14').onclick = go(false); dead = { at: performance.now(), go: go(bed) }; pack = d.box?.id;
}
let pack = null; on('looted', d => { if (d.actor === G.player && pack && d.box?.id === pack) { mark('pack'); pack = null; toast('Got it back'); } });
export { NAVY, input };
