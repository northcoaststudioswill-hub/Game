// What you can take from the people above the chair: five arts with their forks, and three things that happen when one art follows
// another. roadarts.js hands on whatever it does not know, and forge.js handles these like anybody else's. No DOM.
import { Exact as Math } from './exact.js';
import './upperdata.js';
import { plant, fell, stands } from './uppersim.js';
const hyp = Math.hypot,
  to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export { UPFORKS, UPDUETS } from './upperdata.js';
const ahead = (S, d, side = 0) => {
  const p = S.p;
  return [p.x + Math.sin(p.a) * d + Math.cos(p.a) * side, p.z + Math.cos(p.a) * d - Math.sin(p.a) * side];
};
const round = (S, k, o = {}) => {
  S.up.spin = { t: 0, T: 1.05, r: 4.2, k, L: new Set(), S: new Set(), ...o };
  S.p.inv = Math.max(S.p.inv, 0.35);
  S.emit('upspin', { x: S.p.x, z: S.p.z, r: S.up.spin.r });
};
// again: how to do somebody else's art, from forge.js
export function cast3(S, id, tg, k, ghost, again) {
  const p = S.p,
    f = (p.fork || {})[id],
    U = S.up;
  if (id === 'clay') round(S, k * (ghost ? 0.6 : 1), f === 'glaze' ? { r: 7.6, big: 1 } : f === 'fired' ? { fired: 1 } : {});
  else if (id === 'clock') {
    if (U.hold) return;
    U.hold = { t: 0, T: (f === 'snooze' ? 4 : 2) * (ghost ? 0.5 : 1), L: [], k, strike: f === 'strike', fast: f === 'snooze' };
    S.emit('uphold', { x: p.x, z: p.z, T: U.hold.T });
  } else if (id === 'grower') {
    const o = { near: 0.9, t: 0.35, k: k * 1.25, ...(f === 'ripe' ? { ripe: 1 } : {}) };
    if (f === 'bed' && !ghost) for (const s of [-1.7, 0, 1.7]) plant(S, ...ahead(S, s ? 2.1 : 2.6, s), o);
    else if (!plant(S, ...ahead(S, ghost ? 0 : 2.4), o)) {
      // there is one there already, so it had better come down
      const q = U.stems.find((s) => stands(s) && hyp(s.x - p.x, s.z - p.z) < 4);
      if (q) fell(S, q, tg ? to(q, tg) : p.a, 1.4);
    }
  } else if (id === 'onion') {
    U.coats = Math.max(U.coats, ghost ? 1 : f === 'five' ? 5 : 3);
    S.emit('updress', { x: p.x, z: p.z, n: U.coats });
  } else if (id === 'joiner') {
    const last = p.uLast && p.techs.includes(p.uLast) && p.uLast !== 'joiner' ? p.uLast : null;
    if (f === 'level' && !ghost) {
      p.recall = 1;
      p.slip = 2;
    }
    if (!last) {
      // you have not done anything yet. There is a hammer
      const [x, z] = tg && hyp(tg.x - p.x, tg.z - p.z) < 6 ? [tg.x, tg.z] : ahead(S, 2.6);
      for (let i = 0; i < (f === 'twice' ? 3 : 2); i++)
        S.mine.push({ shape: { t: 'disc', x, z, r: 2.6 + i * 0.5, a0: 0 }, t: 0, T: 0.22 + i * 0.42, dmg: 34 * k * S.dmgK(), post: 34 * k, how: 'tech', k: 'uphammer' }); // prettier-ignore
      return;
    }
    S.emit('uponce', { id: last });
    again(last, k * 1.33);
    if (f === 'twice' && !ghost) S.mine.push({ T: 0.7, t: 0, art: last, x: p.x, z: p.z });
  }
} // prettier-ignore
export function duet3(S, id, tg) {
  const p = S.p;
  if (id === 'fair') {
    p.st = 'reed';
    p.hits = new Set();
    p.twice = 0;
    round(S, 1.5, { r: 6, T: 1.2 });
  } else if (id === 'hedge') {
    for (let i = 0; i < 4; i++) plant(S, ...ahead(S, 2 + i * 1.5), { near: 0.9, t: 0.5 - i * 0.12, ripe: 1, k: 1.1 });
    S.shots.push({ x: p.x, z: p.z, a: p.a, v: 15, dmg: 34, post: 28, own: 1, wave: 1, hits: new Set(), t: 0, r: 1.3 });
  } else if (id === 'soup') {
    S.up.coats = 6;
    p.boil = 9;
    p.boilT = 0;
    S.emit('updress', { x: p.x, z: p.z, n: 6 });
  } else return false;
  void tg;
  return true;
}
