import a from 'node:assert';
import { W } from '../game/js/state.js';
import * as P from '../game/js/people.js';
const T = 1e12, H = 3600e3, MOMENTS = ['see', 'warn', 'hit', 'hurt', 'flee', 'kill', 'down', 'raid', 'tag', 'run', 'late', 'missed', 'horn', 'blame', 'aboard', 'back', 'rope', 'thanks', 'wheel', 'rob', 'shove'];
a.deepEqual(P.PEOPLE.map((p) => p.plot), [3, 7, 9, 11, 16, 21, 28]);
for (const p of P.PEOPLE) { for (const m of MOMENTS) a(p.say[m]?.length, p.name + ' ' + m); for (const k of ['key', 'broke', 'failed', 'open', 'empty', 'asleep']) a(P.told(k, p.plot), p.name + ' ' + k); }
P.resent(7, 14, 'kill', T); a.equal(P.grudge(7, 14, T), 0.5); a(Math.abs(P.grudge(7, 14, T + 18 * H) - 0.25) < 1e-9);
P.resent(16, 14, 'raid', T); a.equal(P.grudge(16, 14, T + 90 * H), 0.6); a.equal(P.worst(16, T).plot, 14); a.equal(P.resent(14, 3, 'kill'), 0);
P.resent(7, 14, 'hit', T); a.equal(W.grudges['7>14'].why, 'kill');
a.deepEqual(JSON.parse(JSON.stringify(W.grudges)), W.grudges);
const inv = { wood: 300, scrap: 40, alloy: 20, 'tag:9': 1, bandage: 2 }, took = P.pickings(7, inv); a(took.scrap && took.alloy && !took['tag:9']); for (const i in took) a(took[i] <= inv[i]);
P.settled(16, 14); a.equal(P.grudge(16, 14, T), 0); console.log('people: ok');
import { CAST } from '../game/js/cast.js'; import { emit, G } from '../game/js/state.js';
CAST.forEach((c, i) => { a.equal(c.plot, P.PEOPLE[i].plot); for (const k of ['fight', 'nerve', 'raid', 'greed', 'skill', 'bold']) a(c[k] >= 0 && c[k] <= 1, c.name + k); a(['wave', 'run', 'hoard', 'hunt', 'trade', 'watch'].includes(c.way)); });
W.grudges = {}; P.init(); const me = { kind: 'player', plot: 14, x: 0, z: 0, inv: { 'tag:9': 1 } }, m = { kind: 'bot', plot: 7, x: 3, z: 0, hp: 40 }; G.player = me; G.bots = [m, { kind: 'bot', plot: 9, x: 2, z: 2, hp: 100 }];
emit('hit', { attacker: me, target: m, dmg: 5 }); emit('died', { actor: m, by: me }); a(P.grudge(7, 14) > 0.5); P.update(2); a(P.grudge(9, 14) > 0.2); emit('raid', { plot: 14, by: m }); a.equal(P.grudge(14, 7), 0); console.log('memory: ok');
