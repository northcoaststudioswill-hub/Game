// whitcomb. The first five minutes. One paper tag at a time, pinned to the thing it is about, gone the moment you have done it.
import { G, on, dist } from './state.js';
import { MAP } from './map.js';
import { input } from './input.js';
import { addEcho } from './echoes.js';
import { banner } from './hud.js';
import { sfx } from './audio.js';

const done = new Set(), KEY = 'nsl.taught'; let fresh = true, t = 0, tag, bold, text, cur = null, shownAt = 0, walked = 0, last = null, hint = null, fellAt = 0;
const touch = () => document.body.classList.contains('touching') || input.touch;
const say = (kb, th) => touch() ? th : kb;
const foe = id => G.enemies.find(e => e.id === id && !e.dead);
const door = () => G.doors.get('d1'), near = (o, r) => dist(G.player, o) < r;
const mark = k => { done.add(k); try { localStorage.setItem(KEY, [...done].join()); } catch {} };

// a stranger's last nine seconds, written by hand: step in, one two three, roll out, wait, step in, heavy, and the mistake
function stranger() {
  const s = [], e = MAP.firstEcho; let x = e.x, z = e.z; const put = (n, code, dx = 0, dz = 0, a = 1.57) => { for (let i = 0; i < n; i++) { x += dx / n; z += dz / n; s.push(x, z, a, code); } };
  put(6, 0); put(5, 1, 2, 0); put(5, 9); put(5, 10); put(7, 11, .3); put(5, 2, -2.4, 1.2, -2.0); put(8, 0); put(6, 1, 2.3, -1); put(11, 12); put(5, 2, -1.6, -1.4, -2.3); put(8, 0); put(6, 1, 1.4, 1.2); put(5, 9); put(8, 3);
  return { id: 'stranger-0', uid: 'nobody', name: 'a stranger', x: e.x, z: e.z, s, scrap: 0, coolant: 0, cause: '', at: Date.now() + 864e5, power: .5 };
}

// first match wins. when() may be asked every frame; at() is what the tag hangs on.
const STEPS = [
  { id: 'door', when: () => !door().open && G.player.z < 69 && near(door(), 13), at: () => MAP.doors[0], b: () => 'This is the other side', t: () => say('Press E. Kick it.', 'Tap the label. Kick it.') },
  { id: 'move', when: () => t > .6 && walked < 3 && !done.has('hit'), at: () => G.player, b: () => say('W A S D to walk', 'Left thumb walks'), t: () => 'Go to the pale one. It is already dead.' },
  { id: 'hit', when: () => foe('c1') && near(foe('c1'), 9), at: () => foe('c1'), b: () => say('Click, or J, to hit', 'Big yellow key hits'), t: () => 'The pale one is a stranger\'s last nine seconds. Do what it does.' },
  { id: 'heavy', when: () => done.has('hit') && foe('c1') && foe('c1').hp < 55 && near(foe('c1'), 5), at: () => foe('c1'), b: () => say('Right click, or K: heavy', 'The key above it: heavy'), t: () => 'Slow. Worth it.' },
  { id: 'roll', when: () => G.enemies.some(e => !e.dead && e.state === 'attack' && near(e, 4.5)), at: () => G.enemies.find(e => !e.dead && e.state === 'attack' && near(e, 4.5)), b: () => say('Space rolls', 'Left key rolls'), t: () => 'Through the swing, not away from it.', keep: 1.6 },
  { id: 'inject', when: () => G.player.hp < 52 && G.player.flasks > 0 && !G.enemies.some(e => !e.dead && e.state === 'attack' && near(e, 4)), at: () => G.player, b: () => say('R injects', 'Injector key'), t: () => 'Takes a second. Step back first.', keep: 2.5 },
  { id: 'cable', when: () => done.has('hit') && !foe('c1') && !door().open && G.player.x < 32 && G.player.z > 69, at: () => ({ x: Math.min(40, G.player.x + 4), z: 76 }), b: () => 'Follow the cable', t: () => 'That door only opens from its other side.', keep: 5 },
  { id: 'node', when: () => done.has('hit') && MAP.nodes.some(n => G.hittables.has(n.id) && near(n, 4)) && !G.enemies.some(e => !e.dead && e.awake && near(e, 9)), at: () => MAP.nodes.find(n => G.hittables.has(n.id) && near(n, 4)), b: () => 'Break it', t: () => 'Scrap pays for everything here.' },
  { id: 'rest', when: () => door().open && t - fellAt > 4 && near(MAP.shrines[0], 24) && !G.player.shrine, at: () => MAP.shrines[0], b: () => 'Rest at the relay', t: () => 'It heals you. It also puts every one of them back.' },
  { id: 'echo', when: () => G.echoes.some(e => e.mine && !e.sentry && near(e, 8)), at: () => G.echoes.find(e => e.mine && !e.sentry && near(e, 8)), b: () => 'That is you, nine seconds late', t: () => 'Take your scrap and it ends. Leave it and it keeps fighting here.', keep: 7 },
  { id: 'cold', when: () => G.player.heat < 55, at: () => G.player, b: () => 'You are losing heat', t: () => 'Relays give it back. So does a reactor with coolant in it. ' + say('B builds.', ''), keep: 6 },
];
export function initOnboard() {
  try { for (const k of (localStorage.getItem(KEY) || '').split(',')) if (k) done.add(k); } catch {}
  fresh = !done.has('rest') && !G.player.shrine;
  if (fresh) addEcho(stranger());
  tag = document.createElement('div'); tag.className = 'w-tag'; bold = document.createElement('b'); text = document.createElement('span'); tag.append(bold, text); document.body.append(tag);
  on('enemy:hit', ({ by }) => { if (by === 'player') mark('hit'); });
  on('player:swing', ({ move }) => { if (move === 'heavy') mark('heavy'); });
  on('node:hit', () => mark('node')); on('player:heal', () => mark('inject')); on('rest', () => mark('rest'));
  on('echo:taken', () => mark('echo')); on('player:dodge', () => mark('roll'));
  on('door:opened', ({ id }) => { if (id === 'd1') mark('door'); });
  on('door:fell', ({ id }) => {
    if (id !== 'd1') return; fellAt = t; const s = Math.round(t);
    setTimeout(() => { banner('You woke up here', s < 600 ? `${s} seconds to walk ten metres.` : 'The long way.'); }, 350);
  });
}
export function updateOnboard(dt) {
  const p = G.player; if (last) walked += Math.min(1, Math.hypot(p.x - last.x, p.z - last.z)); last = { x: p.x, z: p.z }; t += dt;
  const c1 = foe('c1'); if (fresh && c1 && !done.has('hit')) c1.hp = Math.max(c1.hp, 44); // the stranger never steals your first kill
  if (!door().open) for (const id of ['c2', 'c3']) { const e = foe(id); if (e && e.maxHp > 44) e.hp = e.maxHp = 44; } // the Cradle's husks are half broken already: the door should come within a minute
  if (walked >= 3) done.add('move');
  let s = null;
  if (G.mode === 'play') { if (cur && t - shownAt < (cur.keep || .5) && !done.has(cur.id) && cur.at()) s = cur; else for (const q of STEPS) if (!done.has(q.id) && q.when() && q.at()) { s = q; break; } }
  if (s !== cur) { if (cur?.keep && t - shownAt >= cur.keep) mark(cur.id); if (s && done.has(s.id)) s = null; cur = s; shownAt = t; tag.classList.toggle('on', !!s); if (s) { bold.textContent = s.b(); text.textContent = s.t(); sfx('paper', { vol: .4 }); } }
  if (!cur) return;
  const o = cur.at(), q = G.view.toScreen(o.x, cur.id === 'door' ? 3.6 : cur.id === 'rest' ? 5 : 2.5, o.z), w = tag.offsetWidth, h = tag.offsetHeight; let x = q.x - 16, y = q.y - h - 26; const low = y < 12; if (low) y = q.y + 60;
  x = Math.max(10, Math.min(innerWidth - w - 10, x)); y = Math.max(10, Math.min(innerHeight - h - 190, y)); tag.classList.toggle('low', low); tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
