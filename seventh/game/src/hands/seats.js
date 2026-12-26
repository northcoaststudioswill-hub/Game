// THE SEATS (Ada), with the face KNOX's main.js wants: who[i] = the device in seat i or undefined, read() = [{x, z, a} or undefined], again, touch, thumb, rumble(i, k, s), onsit(i, id, first), onleave(i, id).
// A seat is a body in the sim; whether a hand or a bot moves it may change at any moment and the sim never knows. The FIRST one sits down by touching anything. Everybody after him presses A and takes a BOT'S seat, with its coins and its trousers: COPY goes first, then COUNTS, BRAVE last, he is the funniest. Hold B (Q, Backspace) for a second, or pull the plug: the bot takes it back.
import { createHands as devices } from './hands.js';
export const ORDER = [0, 3, 2, 1];
export function createHands(el, { seats = 4 } = {}) {
  const who = new Array(seats), hush = [], out = [], res = [], free = []; let clock = 0;
  const D = devices({ has: id => who.includes(id), gone: id => { const i = who.indexOf(id); if (i >= 0) leave(i); } });
  const H = {
    who, again: false, join: false, devices: D, get touch() { return who.includes('touch') || !H.humans && D.coarse && !D.pads; }, get humans() { let n = 0; for (const w of who) if (w) n++; return n; }, get kind() { return H.touch ? 'thumb' : D.pads ? 'pad' : 'keys'; },
    get thumb() { return D.thumb; }, onsit: null, onleave: null, sit, leave, rumble: (i, k, s) => D.rumble(who[i], k, s),
    read(dt = 1 / 60) {
      clock += dt; D.frame(dt); H.again = false; free.length = 0;
      for (const d of D.list.values()) { const i = who.indexOf(d.id); if (d.pressed || d.startPressed) H.again = true; if (i < 0) { if (d.pressed || d.startPressed || !H.humans && Math.hypot(d.x, d.z) > .5) sit(d.id); else if (d.kind === 'pad') free.push(d.id); } else { out[i] = d.b ? (out[i] || 0) + dt : 0; if (out[i] > 1) leave(i); } }
      H.join = free.length > 0; for (let i = 0; i < seats; i++) { const d = who[i] && D.list.get(who[i]); if (!d) { res[i] = undefined; continue; } if (!d.a) hush[i] = false; const o = res[i] ||= { x: 0, z: 0, a: false }; o.x = d.x; o.z = d.z; o.a = d.a && !hush[i]; } return res;
    },
  };
  function sit(id) { if (who.includes(id)) return -1; const i = ORDER.filter(k => k < seats).find(k => !who[k]); if (i === undefined) return -1; const first = !H.humans; who[i] = id; hush[i] = !first; out[i] = 0; D.rumble(id, .7, .2); H.onsit?.(i, id, first); return i; }   // hush: the press that sits him down is not a poke, except for the very first one
  function leave(i) { const id = who[i]; if (!id) return; who[i] = undefined; if (id === 'kb2') D.split = false; H.onleave?.(i, id); }
  return H;
}
