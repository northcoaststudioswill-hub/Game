// okafor. HUD: the recorder, tags on things you can use, ticks over hurt enemies, the torn sheet when you die, touch keys.
import { G, on, dist, clamp } from './state.js';
import { respawn, nearestInteract, dmgMul } from './player.js';
import { input, press, stickState } from './input.js';
import { record, wipe, drawStrip, drawTorn, drawBoss, machine, makeKey, rr, GLYPH, GRAPHITE, ENAMEL, AMBERKEY } from './strip.js';
import { recordingLeft } from './echoes.js';
import { zoneAt } from './map.js';
import { sfx } from './audio.js';
let view, root, strip, slip, tag, zone, boss, lockEl, torn, recnote, stick, knob, mark = null, acc = 0, zoneUntil = 0, bossLag = 1, cur = null, deadAt = 0;
const foes = [], dmgs = [], mk = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; (p || root).append(e); return e; };
export function initHud(v) {
  view = v; root = document.getElementById('hud'); document.body.classList.add('booted');
  strip = mk('canvas'); strip.id = 'strip'; slip = mk('div', 'slip'); zone = mk('div', 'zone'); boss = mk('canvas'); boss.id = 'boss'; recnote = mk('div'); recnote.id = 'recnote';
  lockEl = mk('div', 'lockmark'); lockEl.innerHTML = '<svg viewBox="-30 -30 60 60" fill="none" stroke="#d8431f" stroke-width="3.2"><path d="M-22-10v-12h12M22-10v-12h-12M-22 10v12h12M22 10v12h-12"/></svg>';
  tag = mk('button', 'tag'); tag.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); press('use'); });
  torn = mk('div'); torn.id = 'torn';
  for (let i = 0; i < 10; i++) { const c = mk('canvas', 'foe'); c.height = 7; foes.push(c); }
  touchKeys();
  on('player:swing', d => mark = d.move === 'heavy' ? 'heavy' : 'light'); on('player:hit', () => mark = 'hit');
  on('player:hit', d => { if (d.move !== 'cold') pop(G.player, d.dmg, 'p'); });
  on('enemy:hit', d => pop(d.e, d.blocked ? 'blocked' : d.dmg, d.by === 'echo' ? 'e' : ''));
  on('player:died', die); on('player:respawn', () => { torn.className = ''; torn.replaceChildren(); wipe(); });
  addEventListener('keydown', e => { if (G.mode === 'dead' && performance.now() - deadAt > 900 && /Space|Enter|KeyE/.test(e.code)) wake(); });
}
const wake = () => { if (G.mode === 'dead') { sfx('click'); respawn(); } };
function die(d) {
  mark = 'hit'; deadAt = performance.now();
  setTimeout(() => {
    if (G.mode !== 'dead') return; const sheet = mk('div', 'sheet', torn), cv = mk('canvas', '', sheet), w = mk('div', 'words', sheet), z = zoneAt(d.x, d.z); drawTorn(cv, G.t);
    mk('p', 'cause', w).textContent = d.cause;
    mk('p', '', w).textContent = `These nine seconds are still fighting${z ? ' in ' + z.name : ''}.`;
    mk('p', '', w).textContent = d.scrap ? `They are holding your ${d.scrap} scrap. Take it back and they stop. Leave it and you have help there.` : 'You carried no scrap, so there is nothing to take back. Leave them to it.';
    const b = mk('button', '', torn); b.textContent = G.player.shrine ? 'Wake at the relay' : 'Wake where you landed'; b.onclick = () => performance.now() - deadAt > 900 && wake(); torn.className = 'on'; sfx('tear');
  }, 750);
}
export function toast(t) { const c = mk('div', 'chit', slip); c.textContent = String(t).slice(0, 160); while (slip.children.length > 3) slip.firstChild.remove(); setTimeout(() => c.remove(), 2600 + c.textContent.length * 45); }
export function banner(a, b) { zone.textContent = a; if (b) mk('small', '', zone).textContent = b; zone.classList.add('on'); zoneUntil = performance.now() + 3200; }
function pop(a, v, cls) { if (dmgs.length > 14) dmgs.shift().el.remove(); const el = mk('div', 'dmg ' + cls); el.textContent = v; dmgs.push({ el, x: a.x + (Math.random() - .5) * .7, z: a.z, y: (a.boss ? 3.6 : 2.1), t: 0 }); }

const NAMES = { light: 'Strike', heavy: 'Heavy strike', roll: 'Roll', flask: 'Use injector', lock: 'Lock on', build: 'Build' };
function touchKeys() {
  const t = document.getElementById('touch'), deck = mk('div', 'deck', t);
  for (const [k, w, h, paint] of [['light', 78, 78, AMBERKEY], ['heavy', 78, 62, ENAMEL], ['roll', 62, 78, ENAMEL], ['flask', 62, 62, ENAMEL], ['lock', 52, 52, GRAPHITE], ['build', 52, 52, GRAPHITE]]) {
    const b = mk('button', 'key k-' + k, deck); b.setAttribute('aria-label', NAMES[k]); b.append(makeKey(w, h, GLYPH[k], paint)); if (k === 'flask') mk('i', '', b);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); input.touch = true; b.classList.add('down'); press(k); }); for (const u of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(u, () => b.classList.remove('down'));
  }
  stick = mk('div', 'stick', t); const ring = machine(120, 120, (x, y) => Math.max(Math.hypot(x - 60, y - 60) - 58, 43 - Math.hypot(x - 60, y - 60)), q => { for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; q.lineWidth = i % 6 ? 1 : 3; q.beginPath(); q.moveTo(60 + Math.cos(a) * 48, 60 + Math.sin(a) * 48); q.lineTo(60 + Math.cos(a) * 54, 60 + Math.sin(a) * 54); q.stroke(); } }, GRAPHITE);
  knob = machine(58, 58, (x, y) => rr(x, y, 2, 2, 56, 56, 16), q => { q.lineWidth = 2.4; for (const y of [19, 26, 33, 40]) { q.beginPath(); q.moveTo(17, y); q.lineTo(41, y); q.stroke(); } }, ENAMEL, 7); knob.className = 'knob'; stick.append(ring, knob);
  if (matchMedia('(pointer:coarse)').matches) input.touch = true;
}
const at = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
let skip = false, phone = null, touching = null;
export function updateHud(real) {
  const p = G.player, narrow = innerWidth < 640 || innerHeight < 480; if (narrow !== phone) { phone = narrow; document.body.classList.toggle('phone', narrow); }
  if (input.touch !== touching) { touching = input.touch; document.body.classList.toggle('touching', touching); }
  const hide = G.mode === 'title'; root.classList.toggle('off', hide); document.getElementById('touch').classList.toggle('off', G.mode !== 'play'); if (hide) return;
  if (p.state === 'roll' && p.t < .06 && G.mode === 'play') mark ||= p.rollAt !== p.marked ? (p.marked = p.rollAt, 'roll') : null;
  acc += real; if (acc > .04 && (G.mode !== 'dead' || p.t < .5)) { acc = 0; record(G.t, p.hp / p.maxHp, p.heat / p.maxHeat, mark); mark = null; }
  if (skip = !skip) drawStrip(strip, narrow ? Math.min(innerWidth - 16, 420) : 680, narrow ? 96 : 118, p, G.t);
  G.fx.staminaRing(p.x, p.z, clamp(p.st / p.maxSt, 0, 1), p.st <= 0);
  const fk = document.querySelector('.k-flask i'); if (fk && fk.textContent !== String(p.flasks)) fk.textContent = p.flasks;
  // contextual tag
  const it = G.mode === 'play' && !p.dead ? nearestInteract() : null;
  if (it) {
    const s = view.toScreen(it.x, 1.6, it.z), text = it.label(), key = it.id + text; if (key !== cur) { cur = key; tag.replaceChildren(); const sp = mk('span', '', tag); const echo = String(it.id).startsWith('echo:'); tag.classList.toggle('echo', echo); mk('b', '', sp).textContent = text; if (echo) mk('small', '', sp).textContent = 'Or leave it, and it keeps fighting.'; mk('kbd', '', tag).textContent = 'E'; tag.style.display = 'flex'; }
    at(tag, clamp(s.x + 26, 8, innerWidth - tag.offsetWidth - 8), clamp(s.y - 24, narrow ? 150 : 60, innerHeight - (narrow ? 250 : 170)));
  } else if (cur) { cur = null; tag.style.display = 'none'; }
  // hurt enemies: one ink tick per 14 hp, gone when lost
  let n = 0; for (const e of G.enemies) { if (e.boss || e.dead || e.hp >= e.maxHp || n >= foes.length || dist(e, p) > 16) continue; const s = view.toScreen(e.x, 2.35, e.z); if (!s.on) continue; const c = foes[n++], tot = Math.ceil(e.maxHp / 14), left = Math.ceil(e.hp / 14), w = tot * 7 + 3, sig = tot * 100 + left; if (c.sig !== sig) { c.sig = sig; c.width = w; const g = c.getContext('2d'); g.fillStyle = 'rgba(12,11,9,.8)'; g.fillRect(0, 0, w, 7); for (let i = 0; i < left; i++) { g.fillStyle = '#e4e8e2'; g.fillRect(3 + i * 7, 2, 5, 3); } } c.style.display = 'block'; at(c, s.x - w / 2, s.y); }
  for (; n < foes.length; n++) foes[n].style.display = 'none';
  if (p.lock && !p.lock.dead) { const s = view.toScreen(p.lock.x, p.lock.boss ? 1.6 : 1, p.lock.z); lockEl.style.display = 'block'; lockEl.style.transform = `translate(${s.x}px,${s.y}px) scale(${p.lock.boss ? 1.7 : 1})`; } else lockEl.style.display = 'none';
  for (let i = dmgs.length - 1; i >= 0; i--) { const d = dmgs[i]; d.t += real; const s = view.toScreen(d.x, d.y + d.t * 1.3, d.z); if (d.t > .8) { d.el.remove(); dmgs.splice(i, 1); continue; } at(d.el, s.x - 8, s.y); d.el.style.opacity = Math.min(1, (0.8 - d.t) * 4); }
  const b = G.enemies.find(e => e.boss && e.awake && (!e.dead || e.t < 1.6)); document.body.classList.toggle('bossing', !!b); if (b) { const k = b.hp / b.maxHp; bossLag = k > bossLag ? k : bossLag + (k - bossLag) * Math.min(1, real * 2.2); boss.style.display = 'block'; drawBoss(boss, b.name, k, bossLag, b.phase2); } else { boss.style.display = 'none'; bossLag = 1; }
  if (zoneUntil && performance.now() > zoneUntil) { zone.classList.remove('on'); zoneUntil = 0; }
  const rl = recordingLeft(); if (rl > 0) { recnote.style.display = 'block'; recnote.innerHTML = ''; recnote.append(`Recording: ${rl.toFixed(1)}`); mk('small', '', recnote).textContent = 'Swing at the air. This will guard your base.'; } else recnote.style.display = 'none';
  const pad = stickState.id !== null; at(stick, pad ? stickState.x - 60 : 18, pad ? stickState.y - 60 : innerHeight - 146); stick.classList.toggle('live', pad); at(knob, 31 + stickState.dx * 44, 31 + stickState.dy * 44);
}
export { dmgMul };
