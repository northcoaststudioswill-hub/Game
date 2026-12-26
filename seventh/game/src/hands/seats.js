// The four seats (Ada). A seat is a body in the sim; who moves it, a bot or a hand, may change at any moment and the sim never knows. Press A = take a bot's seat, with its coins and its trousers. Hold B for a second, or pull the plug = the bot takes it back.
import { createBot, KINDS } from '../sim/bots.js';
export const COLOUR = ['#f7b32b', '#e8483f', '#b08cff', '#6cc24a'], ORDER = [0, 3, 2, 1];   // whose seat goes first: the average one, COPY, COUNTS, and BRAVE last, he is the funniest
export function createSeats(G) {
  const L = COLOUR.map((colour, i) => ({ i, who: 'bot', device: null, kind: KINDS[i], colour, bot: null, out: 0, since: 0, since_t: 0 })), out = L.map(() => ({ x: 0, z: 0, a: false })); let n = 0;
  const S = {
    list: L, get humans() { return L.filter(s => s.device).length; }, has: id => L.some(s => s.device === id), of: id => L.find(s => s.device === id) || null, [Symbol.iterator]: () => L[Symbol.iterator](),
    deal(sim, seed) { for (const s of L) s.bot = createBot(sim, s.i, s.kind, seed); },          // new bots for a new round; the humans keep their seats
    take(id) { if (S.has(id)) return null; const k = ORDER.find(i => !L[i].device); if (k === undefined) { G.events.emit('seat:full', { id }); return null; } const s = L[k], first = !S.humans; s.device = id; s.who = 'human'; s.out = 0; s.since = G.time.t; out[k].a = true; s.hush = true; n++; G.hands.rumble(id, .7, .2); G.events.emit('seat:take', { i: k, id, first }); return s; },
    leave(i) { const s = L[i]; if (!s.device) return; const id = s.device; s.device = null; s.who = 'bot'; s.out = 0; if (id === 'kb2') G.hands.split = false; G.events.emit('seat:leave', { i, id, empty: !S.humans }); },
    frame(dt) { for (const d of G.hands.list.values()) { const s = S.of(d.id); if (!s) { if (d.pressed && !G.paused) S.take(d.id); } else { s.out = d.b ? s.out + dt : 0; if (s.out > 1) S.leave(s.i); if (G.live && !G.S.over && (d.startPressed || G.paused && d.pressed)) { G.paused = !G.paused; G.events.emit('pause', { on: G.paused }); if (!G.paused) s.hush = true; } } } },
    // one slice of the sim asks: what does everybody do?
    inputs() { for (const s of L) { const o = out[s.i], ov = G.hands.overridden?.[s.i]; let r = ov; if (!r && s.device) { const d = G.hands.list.get(s.device); if (d) { if (!d.a) s.hush = false; const y = G.eye?.yaw || 0, k = Math.cos(y), n = Math.sin(y); r = { x: d.x * k + d.z * n, z: d.z * k - d.x * n, a: d.a && !s.hush }; } else r = { x: 0, z: 0, a: false }; } const b = r ? null : s.bot?.(); r ||= b || { x: 0, z: 0, a: false }; o.x = r.x || 0; o.z = r.z || 0; o.a = !!r.a; } return out; },
  };
  // what the hand feels. In the last second it feels NOTHING, like the ear (Finn's law)
  const buzz = (i, k, t) => { const d = L[i]?.device; if (d) G.hands.rumble(d, k, t); }, all = (k, t) => L.forEach(s => buzz(s.i, k, t)); for (const [n, f] of Object.entries({ poke: e => buzz(e.i, .28, .06), fall: e => buzz(e.i, .55, .16), pop: e => buzz(e.i, .7, .2), caught: e => { all(.35, .15); buzz(e.i, 1, .6); }, thrown: e => buzz(e.i, .8, .3), bank: e => buzz(e.i, Math.min(1, .2 + e.n * .03), .18), bear: e => { if (e.phase === 'hunt') all(.85, .35); } })) G.events.on(n, f);
  G.events.on('hand:gone', e => { const s = S.of(e.id); if (s) S.leave(s.i); }); return S;
}
