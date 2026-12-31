// Title, standing up, the first minute, going down and getting up again, the pause sheet. Owner: marchetti.
import * as THREE from 'three';
import { G, W, now, clamp, lerp, dist, yawTo, on, emit } from './state.js';
import { SPAWN, HOMES } from './town.js';
import { settle, worn, lit, LEGS, mend, raiseLegs, drop } from './actions.js';
import { consume, clearInput, input } from './input.js';
import * as hud from './hud.js';
import * as save from './save.js';
import { openOptions } from './options.js';
import * as pad from './gamepad.js';

const T = document.getElementById('title'), look = new THREE.Vector3(), eye = new THREE.Vector3(); let scene = null, sheet = null, audio = null, player = null, quiet = 0;
import('./audio.js').then((m) => { audio = m; }).catch(() => {}); import('./player.js').then((m) => { player = m; }).catch(() => {});
const mk = (tag, text, cls, to) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; to?.append(e); return e; };
const clock = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const span = (ms) => { const h = ms / 3600e3, m = Math.round(ms / 60e3); return h < 1 ? `${m} minutes` : h < 1.5 ? 'an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`; };

function title() {
  T.replaceChildren(); T.dataset.panel = '1'; T.hidden = false; const known = G.flags.started, sign = mk('div', '', 'sign', T), h = mk('h1', '', '', sign); mk('span', 'No fixed', '', h); mk('span', 'address', '', h);
  if (known) { const box = mk('div', '', 'log', T), a = save.away; mk('p', a && a.ms > 10 * 60e3 ? `You sat down ${span(a.ms)} ago.` : 'You only just sat down.', 'big', box); for (const l of (a?.lines || []).slice(-5)) { const r = mk('p', '', '', box); mk('b', clock(l.t), '', r); mk('span', l.s, '', r); } }
  else mk('p', 'You are the house.', 'big', T);
  const row = mk('div', '', 'row', T), b = mk('button', known ? 'Stand up' : 'Stand up', 'go', row); b.id = 'start'; b.onclick = start;
  if (known) { let sure = 0; const n = mk('button', 'Start again', 'plain', row); n.onclick = () => { if (sure++) { save.wipe(); location.reload(); } else n.textContent = 'Lose everything? Press again'; }; } const o = mk('button', 'Options', 'plain', row); o.onclick = () => openOptions();
  mk('p', 'The seven other houses are played by the computer.', 'small', T);
}
export function init() {
  title(); const p = G.player; p.down = true; p.pose = 'kneel'; p.p = 1;
  addEventListener('keydown', (e) => { if (G.mode === 'title' && !document.querySelector('#options:not([hidden])') && (e.code === 'Enter' || e.code === 'Space') && !e.repeat && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); start(); } });
  on('cellOff', ({ by }) => { if (by === p) { p.broke = (p.broke || 0) + 1; go(1); } }); on('grabbed', ({ house }) => { if (house === p && p.held?.k === 'room') go(2); }); on('worn', ({ house }) => { if (house === p) { go(3); if (worn(p).length >= 3) go(4); } });
  on('denied', ({ why }) => { if (why) hud.toast(why); }); on('legs', ({ house }) => { if (house === p) { go(5); hud.toast('Longer legs. You can carry more, and the tide has further to climb.', 4); } });
  on('felled', ({ house, by }) => { if (house === p) return down(by); if (by === p) { go(6); hud.toast(`Number ${house.no} is down. Everything it wore is yours.`, 4); } });
  on('tornOff', ({ from, by }) => { if (from === p) hud.toast(`${by.name} tore a room off you`); }); on('lightsOut', ({ house }) => { if (house === p) hud.toast('Out of oil. Dark rooms protect nothing. Find a boiler.', 5); });
  on('tide', ({ rising, fresh }) => { if (G.mode === 'play') hud.toast(rising ? 'The tide is coming in. Low rooms go dark' : fresh ? `The tide went out and left ${fresh > 1 ? fresh + ' new blocks' : 'a new block'} behind` : 'The tide is going out', 4.5); }); on('hotelWakes', () => { G.flags.woke = 1; hud.toast('The Grand Hotel is standing up', 5); }); on('flattened', ({ b, by }) => { if (by === p) hud.toast(`${b.name} is gone`); });
}
export function start() {
  if (G.mode !== 'title') return; audio?.unlock?.(); T.hidden = true; clearInput(); const p = G.player, first = !G.flags.started; G.flags.started = 1; G.flags.step ??= 0; G.mode = 'cine'; emit('risen', { house: p });
  const from = G.camera.position.clone(), a = p.yaw + Math.PI; scene = { t: 0, end: first ? 2.6 : 1.6, run(t) { const k = clamp(t / this.end), e = k * k * (3 - 2 * k); p.pose = 'rise'; p.p = e; p.down = k < 0.5; eye.set(p.x + Math.sin(a) * 6.2, (p.hip || 2) + 2.1, p.z + Math.cos(a) * 6.2); G.camera.position.lerpVectors(from, eye, e); look.set(p.x - Math.sin(a) * 2, lerp(1.2, (p.hip || 2) + 0.7, e), p.z - Math.cos(a) * 2); G.camera.lookAt(look); }, done() { p.down = false; p.pose = 'idle'; if (player?.spawn) player.spawn(p.x, p.z, p.yaw, true); G.mode = 'play'; save.write(); } };
}
const step = () => G.flags.step ?? 0, go = (n) => { if (n > step()) { G.flags.step = n; quiet = 0; } };
function first() {                                      // one line at a time, and only what is true right now
  const p = G.player, s = step(), next = LEGS[p.legs];
  if (G.boss && !G.boss.dead && G.boss.building?.woke && dist(p, G.boss) < 45 && G.boss.state !== 'rise') return hud.goal('The ballroom is its heart. Throw something at it');
  if (s === 0) return hud.goal('{light} Hit the building');
  if (s === 1) return hud.goal(p.held ? '{use} Wear it' : '{use} Grab a room out of the water'); if (s === 2) return hud.goal(p.held ? '{use} Wear it' : 'Grab a room and wear it');
  if (s === 3) return hud.goal(`Every lit window takes a hit for you. Wear ${3 - worn(p).length} more`);
  if (s === 4) { if (!next) return go(5); const need = Math.max(0, next.timber - p.timber), st = Math.max(0, next.steel - p.steel); return hud.goal(need ? `Longer legs: knock down trunks, ${need} more timber` : st ? `Longer legs: break rooms, ${st} more steel` : '{legs} Raise your legs'); }
  if (s >= 5 && worn(p).length < 2 && !p.dead) return hud.goal(p.held ? '{use} Wear it' : 'Bare huts lose. Wear a few rooms first');
  if (s === 5) { const b = G.bots.filter((q) => !q.dead).sort((x, y) => dist(x, p) - dist(y, p))[0]; return hud.goal(b ? `Number ${b.no} is wearing ${worn(b).length} rooms. Take them` : ''); }
  if (s === 6 && !G.flags.woke) { hud.mark('hotel', quiet < 40 ? { x: 0, z: -48 } : null, 7, 'Grand Hotel', 'goal'); return hud.goal(quiet < 40 ? 'The Grand Hotel is full of rooms. Help yourself' : ''); } hud.mark('hotel'); hud.goal('');
}
// ---- going down
function down(by) {
  const p = G.player, at = { x: p.x, z: p.z }; hud.goal(''); G.mode = 'dead'; clearInput(); save.write();
  scene = { t: 0, end: 4.2, run(t) { const a = p.yaw + 0.8 + t * 0.12, r = 6 + t * 0.7; eye.set(at.x + Math.sin(a) * r, 2.2 + t * 0.25, at.z + Math.cos(a) * r); G.camera.position.lerp(eye, 0.06); look.set(at.x, 1.2, at.z); G.camera.lookAt(look); }, done() { const h = p.home || SPAWN, t = p.timber, s = p.steel; settle(p, { timber: t, steel: s, legs: p.legs }); p.x = h.x; p.z = h.z; p.yaw = h.yaw ?? Math.PI; p.down = false; if (player?.spawn) player.spawn(p.x, p.z, p.yaw); G.mode = 'play'; hud.toast(by && by !== p ? `${by.name} brought you down. Your rooms are lying where you fell.` : 'You went down. Your rooms are lying where you fell.', 5); hud.mark('mine', at, 2.5, 'Your rooms', 'goal'); mineAt = at; } };
}
let mineAt = null;
// ---- pause
const HELP = [['{move}', 'walk, Shift or L3 to run'], ['{light}', 'punch, or throw what you hold'], ['{heavy}', 'two-handed slam'], ['{use}', 'grab, then wear'], ['{dodge}', 'lurch out of the way'], ['{heal}', 'mend a room with timber'], ['{legs}', 'longer legs'], ['{lock}', 'watch one house']];
function pause() {
  G.mode = 'menu'; try { document.exitPointerLock?.(); } catch { /* fine */ } sheet?.remove(); sheet = mk('div', '', 'sheet', document.body); sheet.dataset.panel = '1'; mk('h2', 'No fixed address', '', sheet); const g = mk('div', '', 'help', sheet); for (const [k, t] of HELP) { const r = mk('p', '', '', g), q = mk('span', '', '', r); hud.rich(q, k); mk('span', t, '', r); }
  mk('p', pad.status === 'ready' ? 'Controller connected.' : pad.status === 'blocked' ? 'This page is not allowed to read a controller.' : 'No controller seen. Press a button on it.', 'small', sheet); const row = mk('div', '', 'row', sheet), b = mk('button', 'Back', 'go close', row); b.onclick = resume; mk('button', 'Options', 'plain', row).onclick = () => { sheet.hidden = true; openOptions(() => { if (sheet) { sheet.hidden = false; G.mode = 'menu'; } }); }; b.focus();
}
function resume() { sheet?.remove(); sheet = null; if (G.mode === 'menu') G.mode = 'play'; clearInput(); }
addEventListener('keydown', (e) => { if (e.code === 'Escape' && sheet && !sheet.hidden) { resume(); e.preventDefault(); e.stopPropagation(); } }, true);

export function update(dt, real) {
  quiet += real; const p = G.player;
  if (G.mode === 'title') {                                 // low over the water behind the hut, the sun and the first block beyond it
    const a = Math.sin(performance.now() * 0.00012) * 0.25, s = Math.sin(p.yaw), c = Math.cos(p.yaw), at = (r, f) => [p.x - c * r + s * f, p.z + s * r + c * f], [x, z] = at(-2.6 + a, -6.2), [lx, lz] = at(-1.7, 3); G.camera.position.set(x, Math.max(G.water + 0.55, 1.1), z); look.set(lx, 2.3, lz); G.camera.lookAt(look);
    p.pose = 'kneel'; p.p = 1; return; }
  if (scene) { const s = scene; s.from ??= performance.now(); s.t = (performance.now() - s.from) / 1000; if (s.t >= s.end) { scene = null; s.done(); } else s.run(s.t); return; }
  if (G.mode !== 'play') return; if (consume('menu')) return pause();
  if (consume('legs')) { const r = raiseLegs(p); if (r !== true) hud.toast(r); } if (consume('drop')) drop(p);
  if (mineAt && dist(mineAt, p) < 4) { mineAt = null; hud.mark('mine'); } first();
}
