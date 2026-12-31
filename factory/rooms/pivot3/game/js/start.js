// Title, first minute and the end of a life. Owner: okafor.
import { G, W, on, emit, clamp } from './state.js';
import { goal, toast, mark, nameOf, report, menu, closeMenu, hint, clock, washOver } from './hud.js';
import { pressSign, screw, drawBulb, bulbWord, CREAM, NAVY } from './sign.js';
import * as pad from './gamepad.js';
import { openOptions } from './options.js';
import { rich } from './glyphs.js';
import { input, clearInput, consume, press } from './input.js';
import * as audio from './audio.js';
import * as save from './save.js';
import * as fxm from './fx.js';
import * as player from './player.js';
import { give } from './actions.js';
import { POI } from './state.js';
import { heightAt } from './nav.js';
import { sea } from './seashape.js';
import * as line from './line.js';
const T = document.getElementById('title'); let sign = null, dead = null, step = 0, go = null, desk = null, helpP = null;
const mk = (t, c, p, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; p.append(e); return e; };
export function init() {
  if (sign) return; T.replaceChildren(); const roof = mk('div', 'roofsign', T), h = mk('h1', '', roof, 'High Water'); h.className = 'vh'; sign = mk('canvas', '', roof); sign.setAttribute('aria-hidden', 'true');
  desk = mk('div', 'desk', T); go = mk('button', 'go', desk, 'Wake up'); go.id = 'start'; go.onclick = start;
  helpP = mk('p', 'pads', desk); mk('p', '', desk, 'Your house floats. So do seven others, and the people in them are bots who play by your rules.');
  addEventListener('keydown', e => { if (G.mode === 'title' && (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON') start(); if (G.mode === 'dead' && dead && performance.now() - dead.at > 1200 && /Enter|Space/.test(e.code) && document.activeElement?.tagName !== 'BUTTON') dead.go(); });
  addEventListener('resize', () => { word = null; });
  on('died', d => { if (d.actor === G.player) sheet(d); }); on('hit', d => { if (d.target === G.player && d.dmg > 0) last = { ...d, t: G.t, stam: G.player.stam }; }); on('gathered', d => { if (d.actor === G.player) { did.hit = 1; } }); on('crafted', d => { if (d.actor === G.player && d.item !== 'bag') did[d.item] = 1; }); on('placed', d => { if (d.actor === G.player) did['p:' + (d.piece?.k || '')] = 1; });
}
export function start() { if (G.mode !== 'title') return; T.classList.add('gone'); audio.unlock?.(); setTimeout(() => { if (audio.debug?.ctx?.state !== 'running' && input.device === 'pad') toast('Browsers keep sound off until one click or key press', 6); }, 1500); setTimeout(() => { T.hidden = true; }, 700); G.mode = 'play'; clearInput(); if (save.fresh) { player.spawn(1.5, 53, 0); G.player.y = heightAt(1.5, 53); G.player._cx = undefined; TD?.start?.('horn', 13); } if (hourWas === 'none') delete window.__hour; else window.__hour = hourWas; emit('start', {});
  const A = save.away; if (A.ms > 5 * 60e3 && A.lines.length) { const h = A.ms / 36e5, ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 60 ? m + ' min' : Math.round(m / 60) + ' h'; }; report({ title: `You were gone ${h < 1 ? Math.round(h * 60) + ' minutes' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`, lines: A.lines.slice(-9).map(l => ({ when: ago(l.t), what: l.s, bad: /broke|took|stole|lost|rot|fell|raid|empty/i.test(l.s) })) }); } }
// the picture behind the words: your own small lit house, and what is coming for it
let hourWas = null; function postcard(t) {
  if (hourWas === null) hourWas = window.__hour ?? 'none'; if (HM?.starter && save.ready?.() !== false && !HM.house(G.player.plot)) HM.starter(G.player.plot, 0, 95, G.player); const h = HM?.house?.(G.player.plot) || { x: 0, y: 1, z: 95 }, c = G.camera, tall = innerWidth < 640, s = Math.sin(t * .13) * 2.5;
  Object.assign(sea, { low: -1.15, high: 6, dx: 0, dz: -1, wall: 3.2, front: -(h.z + 118 + 9 * Math.sin(t * .21)), t }); c.position.set(h.x - (tall ? 9 : 13) + s, h.y + 2.1, h.z - (tall ? 21 : 19)); c.lookAt(h.x + (tall ? 0 : 5), h.y + (tall ? 8 : 6.2), h.z + 30);
}
let HT = null; import('./hotel.js').then(m => { HT = m; }).catch(() => {}); let HM = null; import('./house.js').then(m => { HM = m; }).catch(() => {}); let TD = null; import('./tide.js').then(m => { TD = m; }).catch(() => {});
let offered = false; function offerSaved() { if (offered || save.fresh) return; offered = true; go.textContent = 'Carry on'; const n = mk('button', 'again', desk, 'Start again'); go.after(n); let sure = 0; n.onclick = () => { if (sure++) { save.wipe(); location.reload(); } else n.textContent = 'Lose everything? Press again'; }; }
function respawn() { // you always wake at home; if there is no home left, one has drifted in
  const p = G.player; let h = HM?.house?.(p.plot); if (!h && HM?.starter) h = HM.starter(p.plot, 0, 95); const at = h || POI.shore; player.spawn(at.x, at.z, Math.PI); p.y = heightAt(at.x, at.z); p._cx = undefined; p.swim = false; p.dead = false; for (const i of ['line', 'rock']) if (!p.inv[i]) give(p, { [i]: 1 }); p.food = Math.max(p.food || 0, 50); p.cold = 0; p.weapon = p.inv.line ? 'line' : 'rock';
}

// the name, half under: whatever is below the waterline bends
let word = null, last = null; const did = {};
function drawSign(t) {
  const W = Math.min(innerWidth - 24, 1180), two = innerWidth < 640, H = two ? W * .84 : W * .27, d = Math.min(2, devicePixelRatio || 1);
  if (!word || word.W !== W || (word.f !== document.fonts?.status)) { sign.width = W * d; sign.height = H * d; sign.style.width = W + 'px'; sign.style.height = H + 'px'; const o = document.createElement('canvas'); o.width = W * d; o.height = H * d; const c = o.getContext('2d'); c.scale(d, d); c.fillStyle = '#eef0ea'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const put = (s, x, y, w, h) => { c.save(); c.font = '700 100px "Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif'; const m = c.measureText(s), up = m.actualBoundingBoxAscent || 70; c.translate(x, y); c.scale(w / (m.width + 2), h / up); c.fillText(s, 0, 0); c.restore(); }; if (two) { put('HIGH', W / 2, H * .47, W * .9, H * .43); put('WATER', W / 2, H * .97, W * .94, H * .43); } else put('HIGH WATER', W / 2, H * .94, W * .97, H * .84); word = { W, H, o, f: document.fonts?.status }; }
  const c = sign.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sign.width, sign.height); const y0 = sign.height * (.62 + .035 * Math.sin(t * .8)), st = Math.max(2, Math.round(2 * d));
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(sign.width, 0); for (let x = sign.width; x >= 0; x -= 12) c.lineTo(x, y0 + Math.sin(x * .012 / d + t * 1.7) * 4 * d + Math.sin(x * .031 / d - t * 2.3) * 2 * d); c.clip(); c.drawImage(word.o, 0, 0); c.restore();
  c.save(); c.beginPath(); c.moveTo(0, sign.height); c.lineTo(sign.width, sign.height); for (let x = sign.width; x >= 0; x -= 12) c.lineTo(x, y0 + Math.sin(x * .012 / d + t * 1.7) * 4 * d + Math.sin(x * .031 / d - t * 2.3) * 2 * d); c.clip(); c.globalAlpha = .62;
  for (let y = Math.floor(y0 - 8 * d); y < sign.height; y += st) { const k = (y - y0) / sign.height; c.drawImage(word.o, 0, y, sign.width, st, Math.sin(y * .05 / d + t * 2.6) * (3 + 26 * k) * d, y, sign.width, st); } c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = 'rgba(38,92,104,.6)'; c.fillRect(0, y0 - 8 * d, sign.width, sign.height); c.restore();
}
// first minute: one line at a time, gone as soon as you have done it
const dry = () => G.tide === 'low'; let WR = []; import('./map.js').then(m => { WR = m.WRECKS || []; }).catch(() => {}); const nearWreck = () => { const p = G.player; let b = null, bd = 1e9; for (const w of WR) { const d = Math.hypot(w.x - p.x, w.z - p.z); if (d < bd) { bd = d; b = w; } } return b; }; const have = i => G.player.inv?.[i] || 0, STEPS = [
  { say: () => 'The sea is coming. Get to your house', done: () => did.home },
  { say: () => '{light} Hook a house. Hold until you are aboard', done: () => did.hooked, only: () => G.tide === 'high' },
  { say: () => 'Keep holding: it takes you across. Or {dodge} jump', done: () => did.boarded, only: () => did.hooked && G.tide === 'high' },
  { say: () => !Object.values(W.pieces).some(q => q.plot === G.player.deck && q.k === 'door' && !q.open) || Object.values(W.boxes).some(b => b.k === 'crate' && b.on === G.player.deck && Object.keys(b.inv).length && Math.hypot(b.x - G.player.x, b.z - G.player.z) < 2.6) ? '{use} Take what they have, and get home' : 'Locked? Stand back, hook the door and hold {light}', done: () => did.robbed, only: () => G.player.deck != null && G.player.deck !== G.player.plot },
  { say: () => 'Wrecks hold the good crates. Be home before the sea is', done: () => did.wrecked, only: dry, at: () => nearWreck() },
  { say: () => '{light} Hit a trunk for stalk. Aim at the bright crack', only: dry, done: () => did.hit || have('wood') > 0 || have('fibre') > 0 || have('stone') > 0 },
  { say: () => { const n = need('hatchet'); return n ? `Hatchet: ${n}` : '{bag} Open your bag and make a hatchet'; }, only: dry, done: () => did.hatchet || ['hatchet', 'pick', 'spear', 'cutter', 'maul', 'pipegun', 'rifle'].some(have), k: () => part('hatchet') },
  { say: bagLine, only: dry, done: () => bedded() || up('foundation') || have('scrap') > 0 || have('wood') >= 60, k: () => part('bag') },   // gone the moment you are plainly after a house
  { say: () => `A closed room takes ${have('wood')} of ${left('wood')} stalk and ${have('scrap')} of ${left('scrap')} scrap. Barrels have scrap`, only: dry, done: () => (have('wood') >= left('wood') && have('scrap') >= left('scrap')) || up('foundation'), k: () => Math.min(1, have('wood') / left('wood')) * .5 + Math.min(1, have('scrap') / left('scrap')) * .5 },
  { say: () => '{build} Build: put down a foundation', only: dry, done: () => up('foundation') },
  { say: () => { const n = up('doorway', 1) + up('door', 1) + up('wall', 3); return `Doorway, door and three walls: ${n} of 5 up${short()}`; }, only: dry, done: () => up('doorway', 1) + up('door', 1) + up('wall', 3) >= 5, k: () => (up('doorway', 1) + up('door', 1) + up('wall', 3)) / 5 },
  { say: () => `Now the roof, to keep the cold out${short()}`, only: dry, done: () => up('roof') },
  { say: () => `Claim box inside: nobody else can build here${short()}`, only: dry, done: () => up('box') },
  { say: () => 'Put stalk in the claim box, or the walls rot while you are away', only: dry, done: () => did.fed },
  { say: bagLine, only: dry, done: bedded, k: () => part('bag') },
  { say: () => 'Workbench next. Guns, alloy and charges need one', only: dry, done: () => up('bench') || have('pipegun') || have('rifle') },
  { say: () => `Pipe gun: ${need('pipegun') || 'you can make it now'}`, only: dry, done: () => did.pipegun || have('pipegun') || have('rifle'), k: () => part('pipegun') },
  { say: () => 'At the third high water the Grand Hotel comes loose. Hook it', only: dry, done: () => did.hotel }];
// what stands on your plot, and what the rest of one closed room still costs
let mine = {}; const recount = () => { mine = {}; for (const p of Object.values(W.pieces)) if (p.plot === G.player?.plot) mine[p.k] = (mine[p.k] || 0) + 1; }; for (const e of ['placed', 'pieceGone', 'loaded', 'start']) on(e, () => { recount(); setTimeout(recount, 0); });
const up = (k, n = 1) => Math.min(n, mine[k] || 0), ROOM = { foundation: 1, doorway: 1, door: 1, wall: 3, roof: 1, box: 1 };
const left = i => Object.entries(ROOM).reduce((s, [k, n]) => s + (n - up(k, n)) * (P[k]?.need?.[i] || 0), 0);
const short = () => { const w = left('wood') - have('wood'), c = left('scrap') - have('scrap'); return w > 0 || c > 0 ? `. Still to find: ${[w > 0 && `${w} stalk`, c > 0 && `${c} scrap`].filter(Boolean).join(', ')}` : ''; };
function bedded() { return did.bag || up('bed') || G.player.bed; }
function bagLine() { if (have('bag')) return '{bag} Lay your sleeping bag. You wake where it lies'; const n = need('bag'); return n ? `Sleeping bag: ${n}` : '{bag} Make a sleeping bag. You wake where it lies'; }
on('stored', d => { if (d.actor === G.player && d.box?.k === 'claim') did.fed = 1; });
on('loaded', () => { for (const p of Object.values(W.pieces)) if (p.plot === G.player.plot) did['p:' + p.k] = 1; if (did['p:box']) did.fed = 1; if (G.player.bed) did.bag = 1; });
on('raid', d => { if (d.plot !== G.player?.plot || d.by === G.player) return; toast(`${d.by?.name || 'Somebody'} is breaking into your base`, 6); const q = d.piece; if (q) { mark('raid', q.x, (q.y || 0) + 1.8, q.z, 'Your base'); clearTimeout(raidT); raidT = setTimeout(() => mark('raid'), 45e3); } }); let raidT = 0;
on('pieceGone', d => { if (d.piece?.plot === G.player?.plot && d.by !== G.player && G.mode !== 'title') toast(`Your ${(nameOfPiece[d.piece.k] || d.piece.k)} is gone${d.by?.name ? '. ' + d.by.name : ''}`, 5); }); const nameOfPiece = { box: 'claim box', door: 'front door' };
on('rotted', d => { if (d.piece?.plot === G.player?.plot) toast('Your walls are rotting. Feed the claim box', 5); });
on('night', () => { if (G.mode === 'play') toast('Night. Get under a roof or by a light', 5); });
on('elsewhere', d => menu({ title: 'Open in another window', note: 'Only one window can keep this world.', items: [{ t: 'Play in this one', run: d.back }] }));
/** Menu. The world does not stop for it, and says so. Left and right change a value; so does pressing it. */
let sure = 0; function pause() { sure = 0; sheet1(); }
function sheet1() {
  const seen = pad.status === 'ready' ? 'connected' : pad.status === 'blocked' ? 'this page is not allowed to read one' : 'none seen yet, press a button on it';
  menu({ title: 'High Water', note: 'The world keeps running while you read this. The other seven survivors are bots.', close: 'Back to it', again: sheet1, items: [
    { t: 'Controls', run: () => { controls(); return false; } }, { t: 'Options', run: () => { closeMenu(); openOptions(pause); return false; } }, { t: 'Controller', c: seen, run: () => false },
    { t: sure ? 'Press again to lose everything' : 'Start a new world', run: () => { if (sure++) { save.wipe(); location.reload(); } else sheet1(); return false; } }] });
}
function controls() {
  const P = input.device === 'pad' ? [['move', 'walk'], ['look', 'look'], ['light', 'strike, fire, hold to haul a line'], ['heavy', 'heavy blow'], ['aim', 'aim a gun, or hold on to a target'], ['dodge', 'jump, climb out of the water, roll while locked on'], ['use', 'use, open, search'], ['heal', 'patch up, reload, let go of the line'], ['bag', 'bag and making things'], ['build', 'build'], ['wheel', 'hold: choose what you hold'], ['slots', 'next thing in hand'], ['lock', 'lock on'], ['sprint', 'run']]
    : [['move', 'walk'], ['sprint', 'run'], ['light', 'strike, fire, hold to haul a line'], ['heavy', 'heavy blow, or aim a gun'], ['dodge', 'jump, climb out of the water, roll while locked on'], ['lock', 'lock on'], ['use', 'use, open, search'], ['bag', 'bag and making things'], ['slots', 'what you hold'], ['heal', 'patch up, reload, let go of the line'], ['build', 'build']];
  menu({ title: 'Controls', note: '', close: 'Back to it', again: controls, items: P.map(([c, t]) => ({ t: c, cap: c, c: t, run: () => false })) });
}
const clockTo = ms => { const q = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; };
let hitDone = true, wash = 0;
/** The sea's own clock, always in the same place, counted in minutes and read in one glance. */
function tideClock(ph) {
  const t = ph.name === 'low' ? ph.left + 25 : ph.left; clock(ph.name === 'low' ? 'Sea returns in' : ph.name === 'horn' ? 'The sea is coming' : ph.name === 'wave' ? 'Hold on' : ph.name === 'high' ? 'High water for' : 'The sea is leaving', ph.name === 'wave' ? '' : clockTo(t * 1000), ph.name === 'horn' || ph.name === 'wave' || (ph.name === 'low' && ph.left < 20), ph.name === 'low' ? 1 - ph.k : ph.name === 'high' ? 1 : ph.name === 'ebb' ? 1 - ph.k : ph.k);
}
/** The one thing that outranks everything: where the sea is, where home is. */
function alarm() {
  const p = G.player, h = HM?.house?.(p.plot), aboard = p.deck === p.plot; if (!did.hotel && G.tide !== 'low' && HT?.aboard?.(p)) did.hotel = 1; if (aboard) did.home = 1; if (p.deck != null && p.deck !== p.plot) did.boarded = 1; const ph = TD?.phase?.(); if (h) aboard ? mark('home') : mark('home', h.x, (h.y || 0) + 4.4, h.z, 'Home'); if (!ph) return '';
  const mineHit = line.linesOn(p.plot).find(l => l.by !== p); if (mineHit) { mark('hook', mineHit.b.x, mineHit.b.y + .6, mineHit.b.z, 'Hook'); if (aboard) return `${mineHit.by.name || 'Somebody'} has a line on your house. {use} Cut it`; } else mark('hook');
  G.eta = TD.eta?.(p.z); tideClock(ph); if (G.eta > .4) hitDone = false; else if (!hitDone && (ph.name === 'wave')) { hitDone = true; emit('waveHit', { actor: p }); wash = 1; fxm.shake?.(1); }
  if (ph.name === 'horn' || ph.name === 'wave') { if (aboard) return ph.name === 'horn' ? 'Hold on' : ''; return G.eta > 0 ? `The sea reaches you in ${Math.ceil(G.eta)} seconds. Run home` : ''; }
  if (p.swim) return p.weapon === 'line' ? '{light} Hook a house, hold to be pulled in' : '{dodge} Climb out beside a deck'; return '';
}
on('doorOff', d => { if (d.by === G.player) { did.door = 1; toast('That was their front door', 3); } }); on('lineBit', ({ line: l }) => { if (l.by === G.player && l.to.plot !== undefined) did.hooked = 1; }); on('looted', d => { if (d.actor === G.player && d.box && d.box.plot !== G.player.plot) { did.robbed = d.box.plot ? 1 : did.robbed; if (G.tide === 'low' && !d.box.plot) did.wrecked = 1; } }); on('boarded', d => { if (d.actor === G.player && d.plot === 'hotel') did.hotel = 1; });
let P = {}; import('./base.js').then(m => { P = m.PIECES; }).catch(() => {});
let R = null; import('./items.js').then(m => { R = m.RECIPES; }).catch(() => {});
const need = id => { const q = R?.[id]?.need; if (!q) return ''; return Object.keys(q).filter(i => have(i) < q[i]).map(i => `${have(i)} of ${q[i]} ${nameOf(i).toLowerCase()}`).join(', '); }, part = id => { const q = R?.[id]?.need; if (!q) return 0; const k = Object.keys(q); return k.reduce((s, i) => s + Math.min(1, have(i) / q[i]), 0) / k.length; };
// the fight, taught once, when somebody who means it is close
let taughtT = 0, rollAt = -99, rollEnd = .36, lastAct = null; function teach(dt) {
  const c = G.player?.act; if (c !== lastAct) { lastAct = c; if (c?.name === 'roll' || c?.name === 'backstep') { rollAt = G.t; rollEnd = c.i1 || .36; if (taughtT > 0) { G.flags.fight = 1; hint(''); } } }
  if (G.flags.fight || G.mode !== 'play' || !G.player) return; const p = G.player, near = G.enemies.some(e => !e.dead && !e.hidden && !e.passive && e.team !== p.team && (e.kind !== 'bot' || e.foe === p) && e.kind !== 'grazer' && e.role !== 'grazer' && Math.hypot(e.x - p.x, e.z - p.z) < 8);
  if (near) { taughtT += dt; hint('{lock} locks on, then {dodge} rolls  {heavy} hits hard'); } else hint(''); if ( p.target && taughtT > 4 || taughtT > 14) { G.flags.fight = 1; hint(''); }
}
let lt = 0; export function update(dt, real = dt) {
  if (wash > 0) { washOver(wash); wash = Math.max(0, wash - real * .55); if (!wash) washOver(0); }
  if (G.mode === 'title') { lt += real; if (sign) { drawSign(lt); offerSaved(); rich(helpP, input.device === 'touch' ? '' : pad.status === 'ready' ? (input.device === 'pad' ? '{A} Press A' : 'Press Enter, or A on the controller') : 'Press Enter'); } postcard(lt); return; }
  teach(dt); if (G.mode === 'play' && !G.building) { if (consume('menu')) pause(); else if (consume('help')) controls(); }
  if (G.mode === 'play') { step = STEPS.findIndex(q => !q.done() && (!q.only || q.only())); const s = STEPS[step], q = s?.at?.(); if (q) mark('wreck', q.x, heightAt(q.x, q.z) + 3.4, q.z, 'Wreck'); else mark('wreck'); goal(alarm() || (s ? s.say() : ''), s?.k?.() || 0); } else goal('');
}
const MOVE = { rock: 'rock', hatchet: 'hatchet', pick: 'pick', spear: 'spear', cutter: 'arc cutter', maul: 'maul', boltgun: 'bolt gun', pipegun: 'pipe gun', rifle: 'rail rifle', none: 'bare hands' };
const NAMES = { crab: 'Shore crab', spitter: 'Spitter crab', stalker: 'Stalker', grazer: 'Grazer', guard: 'Hotel guard', gunner: 'Hotel guard', porter: 'Hotel porter', boss: 'The Night Manager', firsthome: 'The Night Manager' };
function why(d) {
  const by = d.by || d.from || last?.attacker, hit = last && G.t - last.t < 1.5 ? last : null, p = G.player; if (d.how === 'drowned') return ['Drowned', 'The line gun pulls you out. So does {dodge} beside a deck.'.replace('{dodge}', input.device === 'pad' ? 'B' : 'Space')]; const hunger = d.how === 'hunger' || (!d.how && (p.food ?? 1) <= 0); if (!by || by === p) return [hunger ? 'Hunger' : 'Cold', hunger ? 'Eat when the sign turns red.' : 'Stay by a light or under a roof at night.'];
  const who = (by.name && !NAMES[by.name] ? by.name : '') || NAMES[by.role] || NAMES[by.kind] || 'Something', what = MOVE[by.weapon], n = hit ? Math.round(hit.dmg) : 0, since = G.t - rollAt, late = since - rollEnd; const roll = since < .9 && late > 0 ? `You rolled ${Math.round(late * 1000)} ms early.` : since < 2.5 && since >= .9 ? 'You rolled, but well before the blow.' : p.stam <= 5 ? 'No breath left to roll.' : hit?.heavy ? 'A heavy blow, and no roll.' : 'You did not roll.';
  return [`${who}${what ? ', ' + what : ''}${n ? ', ' + n : ''}`, /gun|rifle/.test(by.weapon || '') ? 'Shot. Put a wall between you.' : roll];
}
function sheet(d) {
  G.mode = 'dead'; const [who, how] = why(d), old = document.getElementById('lifeguard'); old?.remove(); const el = document.createElement('div'); el.id = 'lifeguard'; document.body.append(el); const w = Math.min(620, innerWidth - 28), h = w < 460 ? 330 : 310;
  const cv = pressSign(w, h, { S: 1.5, wear: .42, paint: (x, y) => y < 74 ? [196, 58, 34] : CREAM, cut: q => { for (const [x, y] of [[13, 13], [w - 13, 13], [13, h - 13], [w - 13, h - 13]]) screw(q, x, y, 4); q.fillRect(0, 73, w, 1.6); } }); cv.style.cssText = `width:${w}px;height:${h}px`; const s = mk('div', 'plate', el); s.style.cssText = `width:${w}px;height:${h}px`; s.append(cv); mk('h2', '', s, 'No lifeguard on duty');
  mk('p', 'who', s, who); mk('p', '', s, how); const inv = d.box?.inv || {}, ks = Object.keys(inv).filter(i => inv[i] > 0); mk('p', '', s, ks.length ? `Everything you carried is in one pack where you fell: ${ks.slice(0, 4).map(i => `${inv[i]} ${nameOf(i).toLowerCase()}`).join(', ')}${ks.length > 4 ? ' and more' : ''}. Whoever takes the key tag can open your door.` : 'You carried nothing. Nothing is lost.');
  const row = mk('div', 'row', el), go = bed => () => { if (performance.now() - dead.at < 700) return; el.remove(); dead = null; G.mode = 'play'; clearInput(); respawn(bed); emit('respawn', { bed }); if (d.box) mark('pack', d.box.x, (d.box.y || 0) + 1.2, d.box.z, 'Your pack'); };
  const bed = true; mk('button', 'go', row, 'Wake at home').onclick = go(true); dead = { at: performance.now(), go: go(bed) }; pack = d.box?.id;
}
let pack = null; on('looted', d => { if (d.actor === G.player && pack && d.box?.id === pack) { mark('pack'); pack = null; toast('Got it back'); } });
export { NAVY, input };
