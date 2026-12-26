// okafor. HUD: the recorder, tags on things you can use, ticks over hurt enemies, the torn sheet when you die, touch keys.
import { G, on, dist, clamp } from './state.js';
import { respawn, nearestInteract, dmgMul } from './player.js';
import { input, press, stickState } from './input.js';
import { record, wipe, drawStrip, drawTorn, drawBoss } from './strip.js';
import { recordingLeft } from './echoes.js';
import { zoneAt } from './map.js';
import { sfx } from './audio.js';
let view, root, strip, slip, tag, zone, boss, lockEl, torn, recnote, stick, mark = null, acc = 0, zoneUntil = 0, bossLag = 1, cur = null, deadAt = 0;
const foes = [], dmgs = [], mk = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; (p || root).append(e); return e; };
const GLYPH = {
  light: '<path d="M10 50C24 44 42 28 50 8"/><path d="M8 40l10 14M40 30l8 6"/>', heavy: '<path d="M30 6v30"/><path d="M14 24l16 18 16-18"/><path d="M8 54h44M16 48l-6 6M44 48l6 6"/>',
  roll: '<path d="M46 18A20 20 0 1 0 50 36"/><path d="M50 8v14H36"/>', flask: '<path d="M22 6h16M25 6v14L14 44c-2 6 2 10 7 10h18c5 0 9-4 7-10L35 20V6"/><path d="M18 38h24"/>',
  lock: '<path d="M8 20V8h12M40 8h12v12M52 40v12H40M20 52H8V40"/><path d="M30 24v12M24 30h12"/>', build: '<path d="M8 52V26l22-16 22 16v26"/><path d="M8 38h44M30 10v42"/>',
};
const svg = (d, w = 5) => `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="square">${d}</svg>`;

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

function touchKeys() {
  const t = document.getElementById('touch'), deck = mk('div', 'deck', t);
  for (const k of ['light', 'heavy', 'roll', 'flask', 'lock', 'build']) {
    const b = mk('button', `key k-${k}${k === 'light' ? ' red' : ''}`, deck); b.innerHTML = svg(GLYPH[k], k === 'light' ? 6 : 5); b.setAttribute('aria-label', { light: 'Strike', heavy: 'Heavy strike', roll: 'Roll', flask: 'Drink flask', lock: 'Lock on', build: 'Build' }[k]); if (k === 'flask') mk('i', '', b);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); input.touch = true; b.classList.add('down'); press(k); }); for (const u of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(u, () => b.classList.remove('down'));
  }
  stick = mk('div', 'stick', t); stick.innerHTML = '<svg viewBox="-60 -60 120 120" fill="none" stroke="#e9e1cd"><path d="M-46 0A46 46 0 0 1 46 0A46 46 0 0 1-46 0" stroke-width="2" stroke-dasharray="2 7.03" opacity=".8"/><g><path d="M-14-14h28v28h-28z" fill="#e9e1cd"/><path d="M-6-5h12M-6 0h12M-6 5h12" stroke="#17150f" stroke-width="2"/></g></svg>';
  const coarse = matchMedia('(pointer:coarse)').matches; if (coarse) input.touch = true;
}
const at = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
let phone = null, touching = null;
export function updateHud(real) {
  const p = G.player, narrow = innerWidth < 640 || innerHeight < 480; if (narrow !== phone) { phone = narrow; document.body.classList.toggle('phone', narrow); }
  if (input.touch !== touching) { touching = input.touch; document.body.classList.toggle('touching', touching); }
  const hide = G.mode === 'title'; root.classList.toggle('off', hide); document.getElementById('touch').classList.toggle('off', G.mode !== 'play'); if (hide) return;
  if (p.state === 'roll' && p.t < .06 && G.mode === 'play') mark ||= p.rollAt !== p.marked ? (p.marked = p.rollAt, 'roll') : null;
  acc += real; if (acc > .04 && (G.mode !== 'dead' || p.t < .5)) { acc = 0; record(G.t, p.hp / p.maxHp, p.heat / p.maxHeat, mark); mark = null; }
  drawStrip(strip, narrow ? Math.min(innerWidth - 16, 420) : 600, narrow ? 88 : 108, p, G.t);
  G.fx.staminaRing(p.x, p.z, clamp(p.st / p.maxSt, 0, 1), p.st <= 0);
  const fk = document.querySelector('.k-flask i'); if (fk && fk.textContent !== String(p.flasks)) fk.textContent = p.flasks;
  // contextual tag
  const it = G.mode === 'play' && !p.dead ? nearestInteract() : null;
  if (it) {
    const s = view.toScreen(it.x, 1.6, it.z), text = it.label(), key = it.id + text; if (key !== cur) { cur = key; tag.replaceChildren(); const sp = mk('span', '', tag); const echo = String(it.id).startsWith('echo:'); tag.classList.toggle('echo', echo); mk('b', '', sp).textContent = text; if (echo) mk('small', '', sp).textContent = 'Or leave it, and it keeps fighting.'; mk('kbd', '', tag).textContent = 'E'; tag.style.display = 'flex'; }
    at(tag, clamp(s.x + 26, 8, innerWidth - tag.offsetWidth - 8), clamp(s.y - 24, narrow ? 150 : 60, innerHeight - (narrow ? 250 : 170)));
  } else if (cur) { cur = null; tag.style.display = 'none'; }
  // hurt enemies: one ink tick per 14 hp, gone when lost
  let n = 0; for (const e of G.enemies) { if (e.boss || e.dead || e.hp >= e.maxHp || n >= foes.length || dist(e, p) > 16) continue; const s = view.toScreen(e.x, 2.35, e.z); if (!s.on) continue; const c = foes[n++], tot = Math.ceil(e.maxHp / 14), left = Math.ceil(e.hp / 14), w = tot * 7 + 3, sig = tot * 100 + left; if (c.sig !== sig) { c.sig = sig; c.width = w; const g = c.getContext('2d'); g.fillStyle = 'rgba(12,11,9,.8)'; g.fillRect(0, 0, w, 7); for (let i = 0; i < left; i++) { g.fillStyle = '#e9e1cd'; g.fillRect(3 + i * 7, 2, 5, 3); } } c.style.display = 'block'; at(c, s.x - w / 2, s.y); }
  for (; n < foes.length; n++) foes[n].style.display = 'none';
  if (p.lock && !p.lock.dead) { const s = view.toScreen(p.lock.x, p.lock.boss ? 1.6 : 1, p.lock.z); lockEl.style.display = 'block'; lockEl.style.transform = `translate(${s.x}px,${s.y}px) scale(${p.lock.boss ? 1.7 : 1})`; } else lockEl.style.display = 'none';
  for (let i = dmgs.length - 1; i >= 0; i--) { const d = dmgs[i]; d.t += real; const s = view.toScreen(d.x, d.y + d.t * 1.3, d.z); if (d.t > .8) { d.el.remove(); dmgs.splice(i, 1); continue; } at(d.el, s.x - 8, s.y); d.el.style.opacity = Math.min(1, (0.8 - d.t) * 4); }
  const b = G.enemies.find(e => e.boss && !e.hostileEcho && e.awake); document.body.classList.toggle('bossing', !!b); if (b) { const k = b.hp / b.maxHp; bossLag = k > bossLag ? k : bossLag + (k - bossLag) * Math.min(1, real * 2.2); boss.style.display = 'block'; drawBoss(boss, b.name, k, bossLag, b.phase2); } else { boss.style.display = 'none'; bossLag = 1; }
  if (zoneUntil && performance.now() > zoneUntil) { zone.classList.remove('on'); zoneUntil = 0; }
  const rl = recordingLeft(); if (rl > 0) { recnote.style.display = 'block'; recnote.innerHTML = ''; recnote.append(`Recording: ${rl.toFixed(1)}`); mk('small', '', recnote).textContent = 'Swing at the air. This will guard your base.'; } else recnote.style.display = 'none';
  if (stickState.id !== null && G.mode === 'play') { stick.style.display = 'block'; at(stick, stickState.x, stickState.y); stick.querySelector('g').setAttribute('transform', `translate(${stickState.dx * 46} ${stickState.dy * 46})`); } else stick.style.display = 'none';
}
export { dmgMul };
