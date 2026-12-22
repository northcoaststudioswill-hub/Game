// What the new small ones do that sim.js would not know: sleeping, rolling, splitting, living in a pot, keeping time, sewing, flying,
// pinching charges and throwing things back. sim.js calls these where it already calls the coast's. No DOM.
import './widedata.js';
import { Exact as Math } from './exact.js';
import { fling } from './wideforge.js';
const DT = 1 / 60,
  hyp = Math.hypot,
  wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
  ang = (dx, dz) => Math.atan2(dx, dz);
export function born(S, e) {
  const d = e.d;
  if (d.sleep) e.asleep = 1;
  if (d.crock) e.pot = d.crock;
  if (d.kite) e.kup = 1;
  if (d.drum) e.beat = 1.4;
}
// everybody left is asleep: is that the same as nobody?
export const quiet = (e) => !!e.asleep;
export function wake(S, e, why) {
  if (!e.asleep) return;
  e.asleep = 0;
  Object.assign(e, { st: 'roar', t: 0.35, atk: null, cool: 0.1 });
  S.emit('wwoke', { e, why });
}
// a sleeper nobody woke goes home when it is over
export function goHome(S) {
  let n = 0;
  for (const e of S.enemies)
    if (e.asleep && e.st !== 'dead') {
      Object.assign(e, { st: 'dead', left: 1, t: 0, atk: null, vx: 0, vz: 0, asleep: 0 });
      n++;
      S.emit('wyawn', { e });
    }
  if (n) {
    S.heal(12 * n);
    S.gain(0.5);
  }
}
// everybody, once a step
export function tick(S, e) {
  const d = e.d,
    p = S.p;
  if (e.asleep) {
    e.cool = 1;
    if (p.st === 'dash' && hyp(p.x - e.x, p.z - e.z) < 2.6 + e.r) wake(S, e, 'dash');
  }
  if (e.wlid > 0) e.wlid -= DT;
  if (d.crock && e.pot <= 0) {
    // it would like another one
    e.nopot = (e.nopot || 0) + DT;
    if (e.nopot > 9 && e.st === 'idle') {
      e.pot = 1;
      e.nopot = 0;
      S.emit('wpotted', { e });
    }
  }
  if (d.kite) {
    // comes down to do it, sits on the floor feeling silly, and goes up again
    const down = e.st === 'act' || e.st === 'rec' || e.st === 'broken' || e.st === 'stag' || e.st === 'roar';
    e.kup = down || (e.st === 'glint' && e.t > S.glint * 0.6) ? 0 : 1;
    e.ky = (e.ky ?? 1) + ((e.kup ? 1 : 0) - (e.ky ?? 1)) * (e.kup ? 0.06 : 0.3);
  }
  if (d.drum && e.st !== 'broken' && e.st !== 'stag' && e.st !== 'dead') {
    e.beat -= DT;
    if (e.beat <= 0) {
      e.beat = 1.75;
      let n = 0;
      for (const o of S.enemies)
        if (o !== e && !o.d.drum && !o.asleep && o.st === 'idle' && !o.master && n < 2) {
          o.cool = Math.min(o.cool, 0.02 + n * 0.1);
          n++;
        }
      S.emit('wbeat', { e, n });
    }
  }
}
// how it stands about. True: it is not going anywhere
export function idle(S, e) {
  if (e.asleep) {
    e.mv = 0;
    return true;
  }
  if (e.d.crock && e.pot <= 0) {
    // out of its pot, it runs
    const p = S.p,
      a = ang(e.x - p.x, e.z - p.z) + e.side * 0.7;
    if (hyp(e.x - p.x, e.z - p.z) < 5.5) {
      e.x += Math.sin(a) * 4.4 * DT;
      e.z += Math.cos(a) * 4.4 * DT;
      e.mv = 4.4;
      e.cool = Math.max(e.cool, 0.4);
      return true;
    }
  }
  return null;
}
// is this going to do anything? [damage, stance] multipliers, or null for the whole of it
export function guarded(S, e, a, how) {
  const d = e.d;
  if (e.asleep && how !== 'ink') {
    wake(S, e, 'hit');
    return null;
  }
  if (d.crock) {
    if (e.pot > 0) {
      if (how === 'heavy' || how === 'tech' || how === 'dash') {
        e.pot--;
        S.emit('wpot', { e, left: e.pot });
        if (e.pot <= 0) {
          e.nopot = 0;
          e.d = { ...d, heavy: 0, speed: 4.4 };
        }
        return [0.5, 0.6];
      }
      return [0.12, 0.3];
    }
    return [1.5, 1.4];
  }
  if (d.lid && !(e.wlid > 0) && (e.st === 'idle' || e.st === 'pre')) {
    // the lid of the box. From the front, it is all lid
    if (Math.abs(wrap(a + Math.PI - e.a)) < 1.2) {
      e.lidn = (e.lidn || 0) + (how === 'heavy' || how === 'tech' ? 2 : 0.5);
      if (e.lidn >= 4) offLid(S, e);
      return [0.22, how === 'heavy' || how === 'tech' ? 0.8 : 0.4];
    }
  }
  if (d.pane && (how === 'shot' || how === 'tech') && ['idle', 'pre', 'glint'].includes(e.st)) {
    if (Math.abs(wrap(a + Math.PI - e.a)) < 1.35) {
      const p = S.p;
      if ((e.paneT || 0) < S.gt) {
        e.paneT = S.gt + 0.5;
        S.shots.push({ x: e.x + Math.sin(e.a) * 0.9, z: e.z + Math.cos(e.a) * 0.9, a: ang(p.x - e.x, p.z - e.z), v: 8.5, dmg: 9 * e.dmgK, own: 0, e, t: 0, r: 0.32 }); // prettier-ignore
        S.emit('wpane', { e });
      }
      return [0.12, 0.15];
    }
  }
  return null;
}
// a blade going under it
export const above = (e) => !!e.kup && e.st !== 'broken';
const offLid = (S, e) => {
  e.wlid = 5;
  e.lidn = 0;
  S.emit('wlid', { e });
};
export function parried(S, e, s) {
  if (e.d.lid && !(e.wlid > 0)) offLid(S, e);
  if (!s) return;
  if (s.tumble && S.alive(e)) {
    // back the way it came, and it does not stop for anybody
    const w = ang(e.x - S.p.x, e.z - S.p.z);
    Object.assign(e, { st: 'stag', stagT: 1.1, t: 0, atk: null, y: 0, vx: Math.sin(w) * 26, vz: Math.cos(w) * 26 });
    fling(S, e, 1.0);
    e.wbowl = 1;
    S.emit('wtumble', { e });
  }
  if (s.swoop && S.alive(e)) {
    e.kup = 0;
    e.post = e.postMax;
    S.brk(e);
  }
}
// the moment of the glint
export function lock(S, e, A, s, w) {
  if (!s.seam) return;
  const p = S.mark(e);
  for (let i = 1; i < s.seam; i++) {
    const a = w + (i % 2 ? 1 : -1) * (0.75 + 0.12 * i),
      len = s.shape.len;
    S.after.push({ shape: { ...s.shape, x: p.x - Math.sin(a) * len * 0.5, z: p.z - Math.cos(a) * len * 0.5, a0: a }, t: 0, T: S.glint + i * 0.34, dmg: s.dmg * e.dmgK, red: false, e, twin: 1, seam: 1 }); // prettier-ignore
  }
}
export function fire(S, e, s) {
  if (s.slop) S.zones.forEach((z) => z.e === e && (z.slop = 1));
}
export function landed(S, e, s) {
  const p = S.p;
  if (s.pinch && p.meter >= 0.5) {
    const n = Math.min(1, p.meter);
    p.meter -= n;
    e.loot = (e.loot || 0) + n;
    S.emit('wpinch', { e, n });
  }
}
// it has been put out. ate: whole
export function fell(S, e) {
  if (e.loot) S.gain(e.loot + 0.5);
  e.loot = 0;
  if (e.d.split && !e.ate && !e.wsplit && S.state === 'fight') {
    e.wsplit = 1;
    for (const k of [-1, 1]) {
      const o = S.spawn(e.d.split, e.x + k * 0.6, e.z + 0.2 * k);
      o.spawnT = 0.3;
      o.vx = k * 5;
      o.vz = -1.5;
      o.cool = 0.6 + 0.3 * k;
      o.got = 1;
    }
    S.emit('wsplit', { x: e.x, z: e.z });
  }
}
// hot things on the floor. They wait for you to stand in them
export function floor(S) {
  const p = S.p;
  for (const q of S.wpud) {
    q.t += DT;
    if (hyp(p.x - q.x, p.z - q.z) < q.r && p.st !== 'dash' && p.y < 0.6) {
      q.in = (q.in || 0) + DT;
      if (q.in > 0.45) {
        q.in = 0;
        S.strike(q.dmg, true, null, q.x, q.z);
      }
    } else q.in = 0;
  }
  if (S.wpud.length) S.wpud = S.wpud.filter((q) => q.t < q.T);
}
