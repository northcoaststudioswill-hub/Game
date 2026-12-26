// The elevator's crew, who were here before anybody. Three abandoned sites and four recordings.
// They are fiction and say so: CREW and a job on every label, never a player's name, never counted as online.
// Everything here is the same for everybody and costs the database nothing; what you took is in your own save.
import { G, emit, dist } from './state.js';
import { addEcho, removeEcho, CODES } from './echoes.js';
import { addCollider } from './collide.js';
import { give } from './player.js';
import { shapeOf, PIECES } from './base.js';
import { saveSoon } from './store.js';
import { toast, banner } from './hud.js';
import { sfx } from './audio.js';

const w = (x, z, ry = 0, k = .5) => ['wall', x, z, ry, k], Q = Math.PI / 2;
export const SITES = [
  { id: 'camp4', name: 'Crew camp 4', x: 14, z: 34, note: 'Crew log, last line: "Two days of coolant. Going to the Dish for more."', pay: { scrap: 34, coolant: 4 },
    pieces: [['hearth', 0, 0, 0, .5], w(-3, -4.5, 0, .75), w(0, -4.5, 0, .35), w(4.5, -1.5, Q, .55), ['locker', -3, 1.5, 0, .8], ['lamp', 3, 3, 0, .7]] },
  { id: 'camp7', name: 'Crew camp 7', x: 34, z: -22, note: 'Crew log: "The rigs only come when the reactor is warm. So we let it go out."', pay: { scrap: 55, coolant: 8 },
    pieces: [['hearth', 0, 0, 0, .4], w(-1.5, 4.5, Q * 2, .3), w(1.5, 4.5, Q * 2, .8), ['recorder', 3, 0, 0, .6], ['locker', -3, -1.5, 0, .5]] },
  { id: 'camp2', name: 'Crew camp 2', x: -68, z: 56, note: 'Crew shift board: ten names. Nine have a line through them.', pay: { scrap: 40, coolant: 5 },
    pieces: [['hearth', 0, 0, 0, .6], w(-4.5, 0, Q, .6), w(-4.5, 3, Q, .9), ['locker', 1.5, 3, 0, .7], ['lamp', -3, -3, 0, .5]] },
];
// [who, job, x, z, yaw, what they were doing, their note]
const TAPES = [
  ['Marsh', 'rigger', 23, 36, 1.2, 'light1 light2 roll light1 light2 light3', 'Marsh, rigger: "Two quick ones, then get out. Do not get greedy like I did."'],
  ['Odell', 'welder', -34, 41, 1.4, 'roll light1 roll light1 heavy', 'Odell, welder: "The small ones jump. Let them miss. Then hit."'],
  ['Iwu', 'surveyor', 60, 17.5, 3.1, 'light1 light1 roll roll heavy', 'Iwu, surveyor: "It turns slower than you walk. Get behind the plate."'],
  ['Castro', 'winch chief', -64, 5, 3.0, 'heavy roll heavy roll light1 light2 light3', 'Castro, winch chief: "Stand by the wall. Let it charge. Move."'],
];
/** Nine seconds, written by hand from a list of moves. */
function perform(x, z, a, moves) {
  const s = [], put = (n, code, step = 0) => { for (let i = 0; i < n && s.length < 360; i++) { x += Math.sin(a) * step / n; z += Math.cos(a) * step / n; s.push(x, z, a, CODES.indexOf(code)); } };
  put(5, 'idle'); put(5, 'run', 1.8);
  for (const m of moves.split(' ')) { if (m === 'roll') { a += 2.5; put(5, 'roll', 3); a -= 2.5; put(4, 'idle'); put(5, 'run', 2.4); } else put(m === 'heavy' ? 10 : 5, m, .4); }
  put(4, 'idle'); put(3, 'hurt'); while (s.length < 260) put(1, 'idle');
  return s;
}
const near = new Set(), lines = []; let tick = 0;
const taken = () => (G.salvaged ||= []);

export function initCrew(view) {
  for (const c of SITES) {
    const pieces = [];
    for (const [type, dx, dz, ry, k] of c.pieces) {
      const d = PIECES[type]; pieces.push(...shapeOf({ type, x: c.x + dx, z: c.z + dz, ry, hp: d.hp * k, maxHp: d.hp, lit: false, rec: null }));
      if (type !== 'lamp') addCollider(`crew:${c.id}:${dx},${dz}`, { x: c.x + dx, z: c.z + dz, hx: d.hx, hz: d.hz, ry, h: d.h });
    }
    view.addStatic(pieces);
    const L = c.pieces.find((p) => p[0] === 'locker'), x = c.x + L[1], z = c.z + L[2];
    G.interact.set('crew:' + c.id, { id: 'crew:' + c.id, x, z, r: 2.1, hold: 0, label: () => (taken().includes(c.id) ? '' : `Open the crew locker`),
      act: () => { if (taken().includes(c.id)) return; taken().push(c.id); give(c.pay); sfx('build', { x, z }); toast(c.note); emit('crew:salvaged', { id: c.id }); saveSoon(); } });
  }
  TAPES.forEach(([name, job, x, z, a, moves, note], i) => {
    const id = 'crew-' + i; lines.push({ id, x, z, rec: { id, uid: 'crew', name: `Crew: ${name}`, x, z, s: perform(x, z, a, moves), scrap: 0, coolant: 0, cause: '', at: Date.now() + 1e11, power: .7, crew: true } });
    G.interact.set('tape:' + id, { id: 'tape:' + id, x, z, r: 2.4, hold: 0, label: () => (taken().includes(id) ? '' : `Play crew tape, ${name}, ${job}`), act: () => { if (!taken().includes(id)) taken().push(id); toast(note); sfx('paper'); saveSoon(); } });
  });
}
export function updateCrew(dt) {
  if ((tick += dt) < .6 || !G.player || G.mode === 'title') return; tick = 0;
  for (const l of lines) { const d = dist(l, G.player), on = near.has(l.id); if (!on && d < 40) { near.add(l.id); addEcho(l.rec); } else if (on && d > 52) { near.delete(l.id); removeEcho(l.id); } }
  for (const c of SITES) { const d = dist(c, G.player), k = 'at:' + c.id; if (d < 9 && !near.has(k)) { near.add(k); banner(c.name, 'Abandoned'); } else if (d > 26) near.delete(k); }
}
