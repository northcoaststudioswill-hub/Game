// THREE MOUNTAINS, one law (Dov). hill.js reads one line of this table at the start; another mountain is a new start of the page. The first line is the mountain we began with, to the last digit.
// seed · v, u how far the valley swings, slow and fast · e half its floor · s, t, w how its flanks begin, how high they are at 90 m, how steep they go on · a, wl the long waves (height, length) · b, ws the short ones · sn snow comes down by so many metres · st from where on there is stone (.9 hardly any, .4 half of it)
export const MOUNTAINS = [
  { id: 0, name: 'The Red Mountain', seed: 0, v: 260, u: 60, e: 26, s: .0042, t: 17.2, w: .42, a: 12, wl: 37, b: 4.4, ws: 19, sn: 0, st: .66 },
  { id: 1, name: 'The White Mountain', seed: 4, v: 330, u: 40, e: 32, s: .0036, t: 12.1, w: .36, a: 14.5, wl: 47, b: 3.4, ws: 23, sn: -21, st: .78 },
  { id: 2, name: 'The Black Mountain', seed: 3, v: 300, u: 112, e: 17, s: .0075, t: 40, w: .62, a: 10, wl: 31, b: 5, ws: 17, sn: 15, st: .44 },
];
const pick = () => { try { const q = new URLSearchParams(location.search).get('m'); if (q !== null) return +q; } catch { } try { if (!/[?&]test/.test(location.search)) return JSON.parse(localStorage.lightfoot || '{}').m; } catch { } return 0; };
export const M = { ...(MOUNTAINS[pick() | 0] || MOUNTAINS[0]) }, choose = id => Object.assign(M, MOUNTAINS[id] || MOUNTAINS[0]);
