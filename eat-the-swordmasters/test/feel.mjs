// The parts of how it feels that arithmetic can judge, without a page: drawing sharpness, how speech is paced, how long a moment holds you.
import { Pace } from '../src/pace.js';
let bad = 0;
const ok = (n, v, x = '') => (v || bad++, console.log(v ? 'pass' : 'FAIL', n, x));
// a machine: how long a frame takes at each sharpness, and what its screen allows
const play = (p, cost, sec, hz = 60) => {
  let t = 0,
    last = 0;
  const L = [];
  while (t < sec) {
    const ms = Math.max(1000 / hz, Math.ceil(cost(p.px) / (1000 / hz) - 0.01) * (1000 / hz));
    t += ms / 1000;
    if (p.frame(ms / 1000)) (L.push([+t.toFixed(1), +p.px.toFixed(2)]), (last = t));
  }
  return { L, last };
};
{
  let p = new Pace(1.5, 3);
  ok('a quick machine is left alone', !play(p, () => 9, 120).L.length && p.px === 1.5);
  p = new Pace(1.5, 3);
  let r = play(p, (x) => 24 * (x / 1.5) ** 2, 20);
  ok('a slow one settles below', p.px < 1.4 && p.px > 0.8 && r.last < 12, JSON.stringify(r.L));
  r = play(p, (x) => 24 * (x / 1.5) ** 2, 600);
  ok('and does not flicker between two', r.L.length <= 8, `${r.L.length} changes in ten minutes`);
  p = new Pace(1.5, 3);
  play(p, (x) => 60 * (x / 1.5) ** 2, 15);
  const low = p.px;
  play(p, () => 9, 120);
  ok('it comes back up when there is room', low < 1.1 && p.px === 1.5, `${low.toFixed(2)} then ${p.px}`);
  p = new Pace(1.5, 3);
  r = play(p, () => 9, 60, 30);
  ok('a phone held at thirty a second stays sharp', p.px === 1.5, JSON.stringify(r.L));
  p = new Pace(1.5, 1);
  ok('never sharper than the screen', p.px === 1);
}
process.exit(bad ? 1 : 0);
