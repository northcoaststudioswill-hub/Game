// Owner: Fitzgerald. One suit gauge, not bars: coolant in the window is life, the lit segments are air,
// the fins outside glow as you burn, and the needle throws the same way as the shadow you stand in.
// What you owe hangs from the top of the visor on red cargo tags.
import { G, on, clamp, NAMES } from './state.js';
import { GLARE_AT, GLARE_HALF } from './shade.js';
import { KINDS } from './settle.js';
import { shortName, nameFor, owe, price } from './ledger.js';
import { TYPES, hasBase, away } from './base.js';
import { closePanel, openPanel } from './survival.js';
import { initPanels, drawPanel } from './panels.js';
import { touchSave } from './save.js';
import { secondsToChange, isShadedAt } from './shade.js';
import { MAP } from './map.js';
import { plateKey, calmTouch } from './touch.js';
import * as paint from './paint.js';

const INK = '#241a44', BONE = '#f3ead6', TEAL = '#1f8f8a', COLD = '#2fd6cb', VERM = '#d8382f', HOT = '#ff5a2e', TAU = Math.PI * 2;
const root = document.getElementById('hud');
export function el(tag, cls, text, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; }
const GLYPH = { glass: 'M8 1 L15 7 L11 19 L4 16 L1 7 Z M8 1 L8 9 L4 16 M8 9 L15 7', bone: 'M1 6 L10 1 L17 5 L17 9 L8 14 L1 10 Z M1 6 L8 10 L17 5 M8 10 L8 14 M1 13 L8 17 L17 12' };
export function glyph(kind, parent) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '-1 -1 20 21'); s.setAttribute('class', 'gl ' + kind); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', GLYPH[kind]); s.append(p); parent?.append(s); return s;
}

let card, dA, dB, dC, cardA, cardN, tool, toolKey = '', leftT = 0, leftAt = 0, dial, dc, size = 132, purse, glassN, boneN, flaskEl, tags, prompt, kTap, kHold, pTap, pHold, pBar, say, sayA, sayB, boss, bossName, bossSeg, build, buildWhy, heat, death, raidEl;
const key = (k) => G.input?.touch ? { E: 'The hand key', B: 'Build' }[k] || k : k;
export function initHud() {
  heat = el('div', 'heat', null, root);
  const left = el('div', 'left', null, root);
  dial = el('canvas', 'dial', null, left); dial.setAttribute('role', 'img'); dial.setAttribute('aria-label', 'Suit gauge: coolant, air and heat'); dc = dial.getContext('2d');
  dial.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (G.mode === 'play') openPanel('ledger'); });
  card = el('div', 'card plt', null, left); cardA = el('div', 'lbl', 'Shade here for', card); cardN = el('div', 'num', '', card);
  purse = el('div', 'purse', null, card); const a = el('span', '', null, purse); glyph('glass', a); glassN = el('b', '', '0', a); const b = el('span', '', null, purse); glyph('bone', b); boneN = el('b', '', '0', b);
  flaskEl = el('div', 'flasks', null, root); tool = el('div', 'tool plt', null, el('div', 'toolbox', null, root)); 
  tags = el('button', 'tags', null, root); tags.setAttribute('aria-label', 'What you owe'); tags.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (G.mode === 'play') openPanel('ledger'); });
  const foot = el('div', 'foot', null, root);
  prompt = el('div', 'prompt plt'); const ln = (c) => { const d = el('div', c, null, prompt); return [el('b', 'k', '', d), el('span', '', '', d)]; }; [kTap, pTap] = ln('tap'); [kHold, pHold] = ln('hold'); pBar = el('i', '', null, el('div', 'track', null, prompt));
  say = el('div', 'say plt', null, foot); foot.append(prompt); say.setAttribute('role', 'status'); sayA = el('div', '', null, say); sayB = el('div', 'sub', null, say);
  build = el('div', 'build', null, foot); buildWhy = el('div', 'why plt', null, build); const row = el('div', 'row', null, build);
  for (const t of TYPES) {
    const k = KINDS[t], e = el('button', 'kind plt', null, row); e.dataset.t = t;
    el('span', 'nm', k.name, e); const c = el('span', 'cost', null, e); for (const [w, n] of Object.entries(k.cost)) { glyph(w, c); el('span', '', String(n), c); }
    e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); G.ui.buildType = t; });
  }
  boss = el('div', 'boss', null, root); bossName = el('div', 'bname plt', null, boss); bossSeg = el('div', 'foil plt', null, boss); for (let i = 0; i < 28; i++) el('i', '', null, bossSeg);
  raidEl = el('div', 'raid', null, root); death = el('div', 'death', null, root); death.append(el('div', 'readout plt')); dA = el('h2', '', '', death.firstChild); dB = el('p', '', '', death.firstChild); dC = el('p', 'c', '', death.firstChild);
  initPanels(); resize(); addEventListener('resize', resize); wire();
}
function resize() { size = Math.min(innerWidth, innerHeight) < 500 ? 112 : 158; const d = Math.min(devicePixelRatio || 1, 2); dial.width = dial.height = size * d; dial.style.width = dial.style.height = size + 'px'; dc.setTransform(d, 0, 0, d, 0, 0); }

// ------------------------------------------------------------------ the gauge
let shownHp = 1, slosh = 0;
const bub = Array.from({ length: 7 }, (_, i) => ({ x: Math.sin(i * 7.1) * 0.6, s: 0.35 + (i * 0.37) % 0.5, o: i * 0.31 }));
function drawDial(dt) {
  const p = G.player, c = dc, S = size, m = S / 2, R = S * 0.38, hp = clamp(p.hp / p.max), t = G.t, low = hp < 0.3;
  if (hp < shownHp - 0.01) slosh = Math.min(1, slosh + (shownHp - hp) * 2); shownHp += (hp - shownHp) * (1 - Math.exp(-9 * dt)); slosh *= Math.exp(-2 * dt);
  const pt = (a, r) => [m + Math.cos(a) * r, m + Math.sin(a) * r], poly = (n, r, off = 0) => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...pt(off + i / n * TAU, r)); c.closePath(); };
  c.clearRect(0, 0, S, S);
  // heat: spikes stand up all round as the suit cooks
  const b = clamp(p.burn || 0); if (b > 0.02) for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * TAU, on = clamp(b * 1.5 - (i % 7) * 0.07), l = R * 1.2 + S * 0.1 * on * (i % 2 ? 0.6 : 1) * (1 + 0.12 * Math.sin(t * 8 + i)); if (on <= 0) continue; c.fillStyle = b >= 1 && Math.sin(t * 14) > 0 ? VERM : HOT; c.beginPath(); c.moveTo(...pt(a - 0.06, R * 1.15)); c.lineTo(...pt(a, l)); c.lineTo(...pt(a + 0.06, R * 1.15)); c.fill(); }
  // casing: twelve flats of bone composite, six screws
  c.save(); c.translate(S * 0.02, S * 0.028); poly(12, R * 1.2, TAU / 24); c.fillStyle = '#1e103666'; c.fill(); c.restore();
  poly(12, R * 1.2, TAU / 24); c.fillStyle = BONE; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.fillStyle = INK; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(...pt((i + 0.5) / 6 * TAU, R * 1.1), S * 0.012, 0, TAU); c.fill(); }
  // the part of the turn where the Glare falls, in hazard paint
  c.save(); c.beginPath(); c.arc(m, m, R * 1.16, (GLARE_AT - GLARE_HALF) * TAU, (GLARE_AT + GLARE_HALF) * TAU); c.arc(m, m, R * 1.03, (GLARE_AT + GLARE_HALF) * TAU, (GLARE_AT - GLARE_HALF) * TAU, true); c.clip(); c.fillStyle = '#eec04a'; c.fillRect(0, 0, S, S); c.strokeStyle = INK; c.lineWidth = S * 0.022; for (let x = -S; x < S; x += S * 0.05) { c.beginPath(); c.moveTo(x, S * 0.4); c.lineTo(x + S * 0.4, 0); c.stroke(); } c.restore();
  // air: thirty-six strokes
  const w = clamp(p.stam / p.maxStam) * 36; c.lineWidth = S * 0.032;
  for (let i = 0; i < 36; i++) { const a = -TAU / 4 + i / 36 * TAU, on = clamp(w - i); c.strokeStyle = '#241a4430'; c.beginPath(); c.moveTo(...pt(a, R * 0.82)); c.lineTo(...pt(a, R * 0.99)); c.stroke(); if (on > 0) { c.globalAlpha = on; c.strokeStyle = w < 9 ? VERM : TEAL; c.stroke(); c.globalAlpha = 1; } }
  // coolant window
  const r = R * 0.72, y0 = m + r - shownHp * 2 * r, wave = (x, k) => Math.sin(x * 0.13 + t * 2.6 + k) * (0.9 + slosh * 7);
  c.save(); c.beginPath(); c.arc(m, m, r, 0, TAU); c.fillStyle = '#171136'; c.fill(); c.clip();
  for (const [col, k, up] of [[low ? '#8f2440' : '#1f63a8', 1.8, 3], [low ? VERM : COLD, 0, 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(m - r - 2, m + r + 2); for (let x = -r - 2; x <= r + 2; x += 3) c.lineTo(m + x, y0 - up + wave(x, k)); c.lineTo(m + r + 2, m + r + 2); c.fill(); }
  c.fillStyle = '#ffffff99'; for (const q of bub) { const y = m + r - ((t * q.s * 0.35 + q.o) % 1) * 2 * r; if (y > y0 + 3) { c.beginPath(); c.arc(m + q.x * r, y, S * 0.012 * (1 + q.s), 0, TAU); c.fill(); } }
  c.strokeStyle = '#0d092066'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const y = m + r - i / 2 * r; c.beginPath(); c.moveTo(m - r, y); c.lineTo(m - r * 0.72, y); c.stroke(); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke();
  c.font = `400 ${Math.round(S * 0.2)}px "Saira Stencil One", "Arial Black", Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = S * 0.03; c.lineJoin = 'round'; c.strokeStyle = '#171136cc'; const n = String(Math.ceil(Math.max(0, p.hp))); c.strokeText(n, m, m + S * 0.012); c.fillStyle = '#fffaf0'; c.fillText(n, m, m + S * 0.012);
  // needle: which way shade falls now
  const a = Math.atan2(G.sun.dy, G.sun.dx); c.fillStyle = INK; c.beginPath(); c.moveTo(...pt(a - 0.15, R * 1.0)); c.lineTo(...pt(a, R * 1.32)); c.lineTo(...pt(a + 0.15, R * 1.0)); c.fill(); c.fillStyle = VERM; c.beginPath(); c.moveTo(...pt(a - 0.09, R * 1.04)); c.lineTo(...pt(a, R * 1.25)); c.lineTo(...pt(a + 0.09, R * 1.04)); c.fill();
}

// ------------------------------------------------------------------ captions and first steps
const WEAPON = { gleaner: 'Rotary saw', snag: 'Rotary saw, on the lunge', reap2: 'Rotary saw, on the backswing', glint: 'Focused sunlight', shove: 'Mirror frame', sexton: 'Radiator slab', slab: 'Radiator slab, from above', tick: 'Mite jaws', parasol: 'Canopy lance', lamplighter: 'Mirror beam' };
const lines = []; let lineT = 0;
export function tell(text, ms = 3400, sub = '') { if (!text || lines.some((l) => l.text === text) || (sayA.textContent === text && lineT > 0)) return; if (lines.length > 3) lines.shift(); lines.push({ text, ms: ms || 3400, sub }); }
const calm = () => !G.enemies.some((e) => e.aggro && !e.dead);
const STEPS = [
  { id: 'fight', when: () => G.enemies.some((e) => e.aggro && !e.dead && Math.hypot(e.x - G.player.x, e.y - G.player.y) < 6), text: () => G.input.touch ? 'Red key cuts. Dodge when it turns red' : 'Click to cut. Space to dodge when it turns red', sub: '', done: () => flags.kill },
  { id: 'walk', when: () => G.t > 0.6 && calm(), text: () => G.input.touch ? 'Drag on the left to walk' : 'WASD to walk', sub: 'Stay in the dark. The sun is killing you', done: () => walked > 2 },
  { id: 'burn', when: () => G.player.burn > 0.45, text: () => 'Suit overheating', sub: 'Get your feet into shade', done: () => G.player.burn < 0.05 },
  { id: 'gather', when: () => flags.kill && flags.body && calm(), text: () => `${key('E')} cuts composite and glass out of the ground`, sub: 'Five composite builds a locker', done: () => G.save.bone >= 5 || hasBase() },
  { id: 'locker', when: () => G.save.bone >= 5 && !hasBase() && calm(), text: () => G.input.touch ? 'Build key, then Cut to set it down' : 'B to build, click to set it down', sub: 'Choose ground where the shade comes back', done: () => hasBase() },
  { id: 'screen', when: () => hasBase() && G.save.bone >= 4 && G.save.glass >= 2, text: () => G.input.touch ? 'Raise a screen: Build, then Cut' : 'Raise a screen: B, then click', sub: 'It throws shade, and it is what they break', done: () => G.save.base.structs.length > 1 },
];
let step = null, walked = 0, lastPos = null; const flags = {};
function teach() {
  const p = G.player; if (lastPos) walked += Math.min(1, Math.hypot(p.x - lastPos[0], p.y - lastPos[1])); lastPos = [p.x, p.y];
  if (step?.done()) { G.save.seen[step.id] = 1; touchSave(); step = null; }
  const next = STEPS.find((s) => !G.save.seen[s.id] && s.when() && !s.done()); if (next && next !== step && (!step || next.id === 'burn' || next.id === 'fight')) step = next;
  if (step && !step.when()) step = null;
}
function wire() {
  on('say', (m) => (typeof m === 'string' ? tell(m) : tell(m?.text, m?.ms, m?.sub)));
  on('kill', () => { flags.kill = true; });
  on('strip', ({ debt }) => { flags.body = true; if (debt && !G.save.seen.strip) { G.save.seen.strip = 1; tell(`You owe ${shortName(debt.name)}`, 5200, 'In the Glare, the suits you stripped walk in to collect'); } });
  on('bury', ({ b }) => { flags.body = true; if (!G.save.seen.bury) { G.save.seen.bury = 1; tell(`${shortName(b.name)} is signed off`, 5200, 'Nothing owed. The sun leaves you alone for a minute'); } });
  on('death', ({ by, name }) => {
    const sun = !by, d = G.save.drop, what = by && (WEAPON[by.move] || WEAPON[by.kind]);
    dA.textContent = sun ? 'The shade moved on' : what || 'Suit breached';
    dB.textContent = sun ? 'Your suit cooked.' : by.boss || !by.name ? NAMES[by.kind] || name : `${by.name}. ${by.debt ? 'You owed it.' : 'A ' + NAMES[by.kind] + '.'}`;
    dC.textContent = d ? `${[d.glass && d.glass + ' glass', d.bone && d.bone + ' composite'].filter(Boolean).join(' and ')} still standing here in your shadow` : '';
  });
  on('raid', ({ names, base, early }) => { raidEl.replaceChildren(); el('b', '', names.map(shortName).join(', '), raidEl); el('span', '', early ? 'would not wait for the Glare' : base ? 'at your walls to collect' : 'coming to find you', raidEl); raidEl.classList.add('on'); root.classList.add('raiding'); setTimeout(() => { raidEl.classList.remove('on'); root.classList.remove('raiding'); }, 4500); });
  let dull = 0; const once = (id, a, b) => { if (G.save.seen[id]) return; G.save.seen[id] = 1; tell(a, 4600, b); };
  on('dullhit', () => { if (++dull === 2) once('dull', 'Fight from the dark', 'Your cutter dies in the sun, and so do they'); });
  on('caught', () => once('caught', 'Do not mash', 'Dodge late, then hit. That one lands for double'));
  on('dazzle', () => once('dazzle', 'It is blind out there', 'Drive them into the sun, then hit'));
  on('recover', (d) => tell(`${d.glass} glass, taken back`));
  on('bossnews', ({ kind, by }) => tell(`${NAMES[kind] || 'Something big'} is down`, 5000, by ? `${by} did it` : ''));
  on('newsave', () => { tell('Your last site came through', 4000, 'Saved from another screen'); setTimeout(() => { if (G.report && G.mode === 'play' && calm()) openPanel('report'); }, 1200); });
  on('play', () => { if (G.report && G.save.seen.walk) setTimeout(() => { if (G.mode === 'play') openPanel('report'); }, 700); });
  addEventListener('keydown', (e) => { if (G.mode === 'panel' && (e.code === 'Escape' || e.code === 'Tab' || e.code === 'KeyE') && e.target?.tagName !== 'INPUT') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) closePanel(); } }, true);
}

// How long the dark lasts under your feet: a coarse look ahead, then the exact second.
function shadeLeft(p) { const now = Date.now(); let t = secondsToChange(p.x, p.y, now, 240); if (t >= 240) return 240; for (let k = 4; k > 0; k--) if (!isShadedAt(p.x, p.y, now + (t - k) * 1000)) return Math.max(0.1, t - k); return t; }
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// ------------------------------------------------------------------ every frame
const set = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } };
const show = (e, v) => { if (e._on !== v) { e._on = v; e.classList.toggle('on', v); } };
/** Shortcuts for testers: __game.away(15) shuts the page for 15 h, __game.debt(3) strips three suits an hour ago, __game.glare() brings them. */
function testers() {
  if (!window.__game || window.__game.away) return;
  Object.assign(window.__game, { openPanel, away: (h) => { away(h); openPanel('report'); }, glare: () => window.__game.setPhase(GLARE_AT - 0.03), debt: (n = 1) => { for (let i = 0; i < n; i++) G.save.debts = owe(G.save.debts, { name: nameFor('t' + Math.random()), kind: 'gleaner' }, 18, Date.now() - 3600000); } });
}
let tagKey = '', flaskKey = '', segKey = '', warned = false;
export function updateHud(dt) {
  const p = G.player, s = G.save; if (!p || !s) return;
  testers();
  const live = G.mode === 'play' || G.mode === 'dead'; show(root, live || G.mode === 'panel'); document.getElementById('touch').style.visibility = G.mode === 'play' ? '' : 'hidden'; drawPanel();
  if (!live) { show(prompt, false); show(build, false); return; }
  drawDial(dt); set(glassN, String(s.glass)); set(boneN, String(s.bone));
  if ((leftAt -= dt) <= 0) { leftAt = 0.5; const pool = MAP.wells.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1.9); leftT = pool ? 999 : p.shade ? shadeLeft(p) : -1; } else if (leftT > 0 && leftT < 900) leftT = Math.max(0.1, leftT - dt);
  // calm bone plate in the dark, amber when the dark is about to leave, red plate the moment you are lit
  const cool = p.cool > 0 && !p.shade, lit = !p.shade && !cool, burning = lit && p.burn >= 1, going = p.shade && leftT < 12;
  set(cardA, burning ? 'You are burning' : lit ? 'You burn in' : cool ? 'Sunproof for' : leftT > 900 ? 'Always dark here' : 'Shade here for');
  set(cardN, burning ? 'Shade!' : lit ? clock((1 - p.burn) * 14) : cool ? clock(p.cool) : leftT > 900 ? 'Safe' : leftT >= 239 ? '4 min' : clock(leftT));
  card.classList.toggle('lit', lit); card.classList.toggle('cook', lit && p.burn > 0.6); card.classList.toggle('going', going);
  if (toolKey !== s.head) { toolKey = s.head; tool.replaceChildren(); plateKey(s.head === 'maul' ? 'heavy' : 'light', '#d8382f', '#fff4e2', tool); el('span', '', NAMES[s.head], tool); }
  calmTouch(calm() && !G.ui.boss); if (G.mode === 'dead') { const [x, y] = paint.project(p.x, p.y, 1.2), narrow = innerWidth < 560; death.firstChild.style.transform = narrow ? `translate(${(innerWidth - 270) / 2}px,${clamp(y + 74, 300, innerHeight - 330)}px)` : `translate(${clamp(x + 70, 12, innerWidth - 330)}px,${clamp(y - 60, 150, innerHeight - 190)}px)`; }
  const fk = s.flasks + '/' + s.maxFlasks; if (fk !== flaskKey) { flaskKey = fk; flaskEl.replaceChildren(); for (let i = 0; i < s.maxFlasks; i++) el('i', i < s.flasks ? 'full' : '', null, flaskEl); flaskEl.setAttribute('aria-label', `${s.flasks} coolant shots left`); }
  const tk = s.debts.map((d) => d.id).join(); if (tk !== tagKey) {
    tagKey = tk; tags.replaceChildren(); const list = [...s.debts].sort((a, b) => a.at - b.at), n = innerWidth < 560 ? 1 : 3;
    list.slice(0, n).forEach((d, i) => { const w = el('span', 'tag', null, tags); w.style.setProperty('--d', (i * 0.37) + 's'); w.style.setProperty('--l', (i * 7) % 12 + 'px'); const t = el('b', '', null, w); el('span', '', shortName(d.name), t); el('small', '', `Owed ${price(d, Date.now())}`, t); el('i', '', null, t); }); if (list.length > n) el('em', '', `${list.length - n} more`, tags); show(tags, list.length > 0);
  }
  heat.style.opacity = clamp(p.burn * 1.1 - 0.1) * 0.95; tags.classList.toggle('due', G.sun.msToGlare < 45000 || G.sun.glare > 0.05);
  const q = G.ui.prompt; show(prompt, !!q && G.mode === 'play'); root.classList.toggle('prompting', !!q); if (q) {
    set(kTap, G.input.touch ? 'Tap hand' : 'E'); set(kHold, G.input.touch ? 'Hold hand' : 'Hold E'); set(pTap, q.tap); set(pHold, q.hold || ''); pBar.style.transform = `scaleX(${q.progress || 0})`; prompt.classList.toggle('two', !!q.hold);
  }
  teach();
  // something said always beats a lesson, and nobody is taught in front of a boss
  if ((lineT -= dt) <= 0) { const l = lines.shift(); if (l) { set(sayA, l.text); set(sayB, l.sub || ''); lineT = l.ms / 1000; show(say, true); } else if (step && !G.ui.boss) { set(sayA, step.text()); set(sayB, step.sub); show(say, true); } else show(say, false); }
  if (G.sun.msToGlare < 40000 && !warned && !G.ui.boss) { warned = true; const d = [...s.debts].sort((a, b) => a.at - b.at)[0]; tell('The Glare is coming', 4500, d ? `Shade halves, and ${shortName(d.name)} walks in` : 'Every shadow shrinks by half'); } if (G.sun.glare > 0.5) warned = false;
  const b = G.ui.boss; show(boss, !!b); root.classList.toggle('bossy', !!b); if (b) { set(bossName, b.name); const n = Math.ceil(clamp(b.hp / b.max) * 28), k = n + ':' + b.phase; if (k !== segKey) { segKey = k; [...bossSeg.children].forEach((e, i) => { e.className = i < n ? 'on' : ''; }); boss.classList.toggle('two', b.phase === 2); } }
  const g = G.ui.ghost; show(build, !!G.ui.buildType); root.classList.toggle('building', !!G.ui.buildType); if (G.ui.buildType) { set(buildWhy, g?.why || (G.input.touch ? 'Cut key raises it, Build changes it' : 'Click or E raises it, B changes it')); buildWhy.classList.toggle('no', !!g?.why); for (const e of build.querySelectorAll('.kind')) e.classList.toggle('sel', e.dataset.t === G.ui.buildType); }
  show(death, G.mode === 'dead');
}
