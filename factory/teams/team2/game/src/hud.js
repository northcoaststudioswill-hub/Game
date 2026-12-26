// Owner: Fitzgerald. One suit gauge, not bars: coolant in the window is life, the lit segments are air,
// the fins outside glow as you burn, and the needle throws the same way as the shadow you stand in.
// What you owe hangs from the top of the visor on red cargo tags.
import { G, on, clamp, NAMES } from './state.js';
import { GLARE_AT, GLARE_HALF } from './shade.js';
import { KINDS } from './settle.js';
import { shortName, nameFor, owe } from './ledger.js';
import { TYPES, hasBase, away } from './base.js';
import { closePanel, openPanel } from './survival.js';
import { initPanels, drawPanel } from './panels.js';
import { touchSave } from './save.js';

const CASE = '#1b1336', FOIL = '#f1ead8', COLD = '#7fe3ee', VERM = '#e2452f', HOT = '#ffb52e', TAU = Math.PI * 2;
const root = document.getElementById('hud');
export function el(tag, cls, text, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e; }
const GLYPH = { glass: 'M8 1 L15 7 L11 19 L4 16 L1 7 Z M8 1 L8 9 L4 16 M8 9 L15 7', bone: 'M1 6 L10 1 L17 5 L17 9 L8 14 L1 10 Z M1 6 L8 10 L17 5 M8 10 L8 14 M1 13 L8 17 L17 12' };
export function glyph(kind, parent) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '-1 -1 20 21'); s.setAttribute('class', 'gl ' + kind); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', GLYPH[kind]); s.append(p); parent?.append(s); return s;
}

let dial, dc, size = 132, purse, glassN, boneN, flaskEl, tags, prompt, kTap, kHold, pTap, pHold, pBar, say, sayA, sayB, boss, bossName, bossSeg, build, buildWhy, heat, death, raidEl;
const key = (k) => G.input?.touch ? { E: 'Use', B: 'Build' }[k] || k : k;
export function initHud() {
  heat = el('div', 'heat', null, root);
  const left = el('div', 'left', null, root);
  dial = el('canvas', 'dial', null, left); dial.setAttribute('role', 'img'); dial.setAttribute('aria-label', 'Suit gauge: coolant, air and heat'); dc = dial.getContext('2d');
  dial.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (G.mode === 'play') openPanel('ledger'); });
  const side = el('div', 'side', null, left);
  purse = el('div', 'purse', null, side); const a = el('span', '', null, purse); glyph('glass', a); glassN = el('b', '', '0', a); const b = el('span', '', null, purse); glyph('bone', b); boneN = el('b', '', '0', b);
  flaskEl = el('div', 'flasks', null, side);
  tags = el('button', 'tags', null, root); tags.setAttribute('aria-label', 'What you owe'); tags.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (G.mode === 'play') openPanel('ledger'); });
  const foot = el('div', 'foot', null, root);
  prompt = el('div', 'prompt'); const ln = (c) => { const d = el('div', c, null, prompt); return [el('b', 'k', '', d), el('span', '', '', d)]; }; [kTap, pTap] = ln('tap'); [kHold, pHold] = ln('hold'); pBar = el('i', '', null, el('div', 'track', null, prompt));
  say = el('div', 'say', null, foot); foot.append(prompt); say.setAttribute('role', 'status'); sayA = el('div', '', null, say); sayB = el('div', 'sub', null, say);
  build = el('div', 'build', null, foot); buildWhy = el('div', 'why', null, build); const row = el('div', 'row', null, build);
  for (const t of TYPES) {
    const k = KINDS[t], e = el('button', 'kind', null, row); e.dataset.t = t;
    el('span', 'nm', k.name, e); const c = el('span', 'cost', null, e); for (const [w, n] of Object.entries(k.cost)) { glyph(w, c); el('span', '', String(n), c); }
    e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); G.ui.buildType = t; });
  }
  boss = el('div', 'boss', null, root); bossName = el('div', 'bname', null, boss); bossSeg = el('div', 'foil', null, boss); for (let i = 0; i < 28; i++) el('i', '', null, bossSeg);
  raidEl = el('div', 'raid', null, root); death = el('div', 'death', null, root); el('h2', '', 'The shade moved on', death); el('p', '', '', death);
  initPanels(); resize(); addEventListener('resize', resize); wire();
}
function resize() { size = Math.min(innerWidth, innerHeight) < 500 ? 108 : 140; const d = Math.min(devicePixelRatio || 1, 2); dial.width = dial.height = size * d; dial.style.width = dial.style.height = size + 'px'; dc.setTransform(d, 0, 0, d, 0, 0); }

// ------------------------------------------------------------------ the gauge
let shownHp = 1, slosh = 0;
const bub = Array.from({ length: 7 }, (_, i) => ({ x: Math.sin(i * 7.1) * 0.6, s: 0.35 + (i * 0.37) % 0.5, o: i * 0.31 }));
function drawDial(dt) {
  const p = G.player, c = dc, S = size, m = S / 2, R = S * 0.38, hp = clamp(p.hp / p.max), t = G.t, low = hp < 0.3;
  if (hp < shownHp - 0.01) slosh = Math.min(1, slosh + (shownHp - hp) * 2); shownHp += (hp - shownHp) * (1 - Math.exp(-9 * dt)); slosh *= Math.exp(-2 * dt);
  const pt = (a, r) => [m + Math.cos(a) * r, m + Math.sin(a) * r], poly = (n, r, off = 0) => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...pt(off + i / n * TAU, r)); c.closePath(); };
  c.clearRect(0, 0, S, S);
  // radiator fins: dark until the suit runs hot
  const b = clamp(p.burn || 0); for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU, on = clamp(b * 24 - (i % 12) * 2 + 0.5), l = R * 1.2 + S * (0.03 + 0.05 * on); c.strokeStyle = on > 0 ? (b >= 1 && Math.sin(t * 14) > 0 ? VERM : HOT) : CASE; c.lineWidth = S * 0.026; c.lineCap = 'butt'; c.beginPath(); c.moveTo(...pt(a, R * 1.1)); c.lineTo(...pt(a, l)); c.stroke(); }
  // casing: twelve flats, foil edge, four screws
  poly(12, R * 1.2, TAU / 24); c.fillStyle = CASE; c.fill(); poly(12, R * 1.15, TAU / 24); c.strokeStyle = '#8d86a8'; c.lineWidth = S * 0.011; c.stroke();
  // the arc where the Glare falls, in hazard paint
  c.save(); c.beginPath(); c.arc(m, m, R * 1.12, (GLARE_AT - GLARE_HALF) * TAU, (GLARE_AT + GLARE_HALF) * TAU); c.arc(m, m, R * 0.97, (GLARE_AT + GLARE_HALF) * TAU, (GLARE_AT - GLARE_HALF) * TAU, true); c.clip(); c.fillStyle = HOT; c.fillRect(0, 0, S, S); c.strokeStyle = CASE; c.lineWidth = S * 0.028; for (let x = -S; x < S; x += S * 0.062) { c.beginPath(); c.moveTo(x, S * 0.4); c.lineTo(x + S * 0.4, 0); c.stroke(); } c.restore();
  // air: twenty-four lamps
  const w = clamp(p.stam / p.maxStam) * 24;
  for (let i = 0; i < 24; i++) { const a0 = -TAU / 4 + (i + 0.12) / 24 * TAU, a1 = -TAU / 4 + (i + 0.88) / 24 * TAU, on = clamp(w - i); c.lineWidth = S * 0.044; c.strokeStyle = '#3a2f5e'; c.beginPath(); c.arc(m, m, R * 0.86, a0, a1); c.stroke(); if (on > 0) { c.globalAlpha = on; c.strokeStyle = w < 4 ? HOT : FOIL; c.stroke(); c.globalAlpha = 1; } }
  // coolant window
  const r = R * 0.72, y0 = m + r - shownHp * 2 * r, wave = (x, k) => Math.sin(x * 0.13 + t * 2.6 + k) * (0.9 + slosh * 7);
  c.save(); c.beginPath(); c.arc(m, m, r, 0, TAU); c.fillStyle = '#0d0920'; c.fill(); c.clip();
  for (const [col, k, up] of [[low ? '#a32b3c' : '#2f8fae', 1.8, 3], [low ? VERM : COLD, 0, 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(m - r - 2, m + r + 2); for (let x = -r - 2; x <= r + 2; x += 3) c.lineTo(m + x, y0 - up + wave(x, k)); c.lineTo(m + r + 2, m + r + 2); c.fill(); }
  c.fillStyle = '#ffffff99'; for (const q of bub) { const y = m + r - ((t * q.s * 0.35 + q.o) % 1) * 2 * r; if (y > y0 + 3) { c.beginPath(); c.arc(m + q.x * r, y, S * 0.012 * (1 + q.s), 0, TAU); c.fill(); } }
  c.strokeStyle = '#0d092066'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const y = m + r - i / 2 * r; c.beginPath(); c.moveTo(m - r, y); c.lineTo(m - r * 0.72, y); c.stroke(); }
  c.fillStyle = '#ffffff26'; c.beginPath(); c.ellipse(m - r * 0.3, m - r * 0.52, r * 0.52, r * 0.2, -0.5, 0, TAU); c.fill(); c.restore();
  // needle: which way shade falls now
  const a = Math.atan2(G.sun.dy, G.sun.dx); c.fillStyle = CASE; c.beginPath(); c.moveTo(...pt(a - 0.1, R * 0.7)); c.lineTo(...pt(a, R * 1.17)); c.lineTo(...pt(a + 0.1, R * 0.7)); c.fill(); c.fillStyle = VERM; c.beginPath(); c.moveTo(...pt(a - 0.07, R * 0.78)); c.lineTo(...pt(a, R * 1.12)); c.lineTo(...pt(a + 0.07, R * 0.78)); c.fill();
}

// ------------------------------------------------------------------ captions and first steps
const lines = []; let lineT = 0;
export function tell(text, ms = 3400, sub = '') { if (!text || lines.some((l) => l.text === text) || (sayA.textContent === text && lineT > 0)) return; if (lines.length > 3) lines.shift(); lines.push({ text, ms: ms || 3400, sub }); }
const calm = () => !G.enemies.some((e) => e.aggro && !e.dead);
const STEPS = [
  { id: 'walk', when: () => G.t > 0.6, text: () => G.input.touch ? 'Drag on the left to walk' : 'WASD to walk', sub: 'Stay in the dark. The sun is killing you', done: () => walked > 2 },
  { id: 'fight', when: () => !calm(), text: () => G.input.touch ? 'Cut to swing. Dodge when it winds up' : 'Click or J to cut. Space to dodge when it winds up', sub: '', done: () => flags.kill },
  { id: 'burn', when: () => G.player.burn > 0.45, text: () => 'Suit overheating', sub: 'Get your feet into shade', done: () => G.player.burn < 0.05 },
  { id: 'gather', when: () => flags.kill && flags.body && calm(), text: () => `${key('E')} cuts composite and glass out of the ground`, sub: 'Five composite builds a locker', done: () => G.save.bone >= 5 || hasBase() },
  { id: 'locker', when: () => G.save.bone >= 5 && !hasBase() && calm(), text: () => `${key('B')} to build, ${key('E')} to set it down`, sub: 'Choose ground where the shade comes back', done: () => hasBase() },
  { id: 'screen', when: () => hasBase() && G.save.bone >= 4 && G.save.glass >= 2, text: () => `Raise a screen. ${key('B')}, then ${key('E')}`, sub: 'It throws shade, and it is what they break', done: () => G.save.base.structs.length > 1 },
];
let step = null, walked = 0, lastPos = null; const flags = {};
function teach() {
  const p = G.player; if (lastPos) walked += Math.min(1, Math.hypot(p.x - lastPos[0], p.y - lastPos[1])); lastPos = [p.x, p.y];
  if (step?.done()) { G.save.seen[step.id] = 1; touchSave(); step = null; }
  const next = STEPS.find((s) => !G.save.seen[s.id] && s.when() && !s.done()); if (next && next !== step && (!step || next.id === 'burn' || next.id === 'fight')) step = next;
  if (step && !step.when() && step.id !== 'walk') step = null;
}
function wire() {
  on('say', (m) => (typeof m === 'string' ? tell(m) : tell(m?.text, m?.ms, m?.sub)));
  on('kill', () => { flags.kill = true; });
  on('strip', ({ debt }) => { flags.body = true; if (debt && !G.save.seen.strip) { G.save.seen.strip = 1; tell(`You owe ${shortName(debt.name)}`, 5200, 'In the Glare, the suits you stripped walk in to collect'); } });
  on('bury', ({ b }) => { flags.body = true; if (!G.save.seen.bury) { G.save.seen.bury = 1; tell(`${shortName(b.name)} is signed off`, 5200, 'Nothing owed. The sun leaves you alone for a minute'); } });
  on('death', ({ by, name }) => { const who = by ? NAMES[by.kind] && !by.name ? 'A ' + NAMES[by.kind] : by.name || name : null; death.lastChild.textContent = (who ? `${who} was there when it did.` : 'The sun was not.') + (G.save.drop ? ' What you carried is standing where you fell.' : ''); });
  on('raid', ({ names, base, early }) => { raidEl.replaceChildren(); el('b', '', names.map(shortName).join(', '), raidEl); el('span', '', early ? 'would not wait for the Glare' : base ? 'at your walls to collect' : 'coming to find you', raidEl); raidEl.classList.add('on'); setTimeout(() => raidEl.classList.remove('on'), 6000); });
  on('recover', (d) => tell(`${d.glass} glass, taken back`));
  on('bossnews', ({ kind, by }) => tell(`${NAMES[kind] || 'Something big'} is down`, 5000, by ? `${by} did it` : ''));
  on('play', () => { if (G.report && G.save.seen.walk) setTimeout(() => { if (G.mode === 'play') openPanel('report'); }, 700); });
  addEventListener('keydown', (e) => { if (G.mode === 'panel' && (e.code === 'Escape' || e.code === 'Tab' || e.code === 'KeyE') && e.target?.tagName !== 'INPUT') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) closePanel(); } }, true);
}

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
  const live = G.mode === 'play' || G.mode === 'dead'; show(root, live || G.mode === 'panel'); document.getElementById('touch').style.visibility = G.mode === 'panel' || G.mode === 'title' ? 'hidden' : ''; drawPanel();
  if (!live) { show(prompt, false); show(build, false); return; }
  drawDial(dt); set(glassN, String(s.glass)); set(boneN, String(s.bone));
  const fk = s.flasks + '/' + s.maxFlasks; if (fk !== flaskKey) { flaskKey = fk; flaskEl.replaceChildren(); for (let i = 0; i < s.maxFlasks; i++) el('i', i < s.flasks ? 'full' : '', null, flaskEl); flaskEl.setAttribute('aria-label', `${s.flasks} coolant shots left`); }
  const tk = s.debts.map((d) => d.id).join(); if (tk !== tagKey) {
    tagKey = tk; tags.replaceChildren(); const list = [...s.debts].sort((a, b) => a.at - b.at), n = innerWidth < 560 ? 3 : 5;
    list.slice(0, n).forEach((d, i) => { const w = el('span', 'tag', null, tags); w.style.setProperty('--d', (i * 0.37) + 's'); w.style.setProperty('--l', 6 + (i * 13) % 17 + 'px'); el('b', '', shortName(d.name), w); }); if (list.length > n) el('em', '', `+${list.length - n}`, tags); show(tags, list.length > 0);
  }
  heat.style.opacity = clamp(p.burn * 1.1 - 0.1) * 0.95; tags.classList.toggle('due', G.sun.msToGlare < 45000 || G.sun.glare > 0.05);
  const q = G.ui.prompt; show(prompt, !!q && G.mode === 'play'); if (q) {
    set(kTap, G.input.touch ? 'Use' : 'E'); set(kHold, G.input.touch ? 'Hold Use' : 'Hold E'); set(pTap, q.tap); set(pHold, q.hold || ''); pBar.style.transform = `scaleX(${q.progress || 0})`; prompt.classList.toggle('two', !!q.hold);
  }
  teach();
  // something said always beats a lesson, and nobody is taught in front of a boss
  if ((lineT -= dt) <= 0) { const l = lines.shift(); if (l) { set(sayA, l.text); set(sayB, l.sub || ''); lineT = l.ms / 1000; show(say, true); } else if (step && !G.ui.boss) { set(sayA, step.text()); set(sayB, step.sub); show(say, true); } else show(say, false); }
  if (G.sun.msToGlare < 40000 && !warned && !G.ui.boss) { warned = true; const d = [...s.debts].sort((a, b) => a.at - b.at)[0]; tell('The Glare is coming', 4500, d ? `Shade halves, and ${shortName(d.name)} walks in` : 'Every shadow shrinks by half'); } if (G.sun.glare > 0.5) warned = false;
  const b = G.ui.boss; show(boss, !!b); root.classList.toggle('bossy', !!b); if (b) { set(bossName, b.name); const n = Math.ceil(clamp(b.hp / b.max) * 28), k = n + ':' + b.phase; if (k !== segKey) { segKey = k; [...bossSeg.children].forEach((e, i) => { e.className = i < n ? 'on' : ''; }); boss.classList.toggle('two', b.phase === 2); } }
  const g = G.ui.ghost; show(build, !!G.ui.buildType); root.classList.toggle('building', !!G.ui.buildType); if (G.ui.buildType) { set(buildWhy, g?.why || `${key('E')} raises it, ${key('B')} changes it`); buildWhy.classList.toggle('no', !!g?.why); for (const e of build.querySelectorAll('.kind')) e.classList.toggle('sel', e.dataset.t === G.ui.buildType); }
  show(death, G.mode === 'dead');
}
