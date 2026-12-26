// THE CAST: reads the plain numbers of sim/rule.js and moves the bear and the four. Decides nothing. (Bo)
//   const cast = createCast(THREE, scene, () => G.S); each picture: cast.frame(t, dt, camera)   and once per sim step: cast.events(S.ev)
import { createBear } from './bear.js';
import { createPerson } from './people.js';
import { kit } from './kit.js';
import { T } from '../sim/rule.js';
import { createBodies } from '../bodies/bodies.js';
export function createCast(THREE, scene, from) {
  const now = typeof from === 'function' ? from : () => from; let S = now();   // a function, because every round has a new S
  const { lumps } = kit(THREE), bear = createBear(THREE), root = new THREE.Group(); scene.add(root); root.add(bear.object); const wrap = (a) => { a %= 6.28319; return a > Math.PI ? a - 6.28319 : a < -Math.PI ? a + 6.28319 : a; };
  const four = S.P.map((p, i) => { const o = createPerson(THREE, i); root.add(o.object); o.onPop = k => globalThis.G?.events?.emit('button', { i: k });   /* for the ear only (Finn) */ const tool = lumps([[0xd8a050, 0, 0, .8, .035, 1.7, .035, Math.PI / 2, 0, 0, 'cyl'], [0xff9ecb, 0, 0, 1.85, .13, .3, .06, Math.PI / 2, 0, 0, 10], [0xffffff, 0, .02, 2.0, .06, .22, .05, Math.PI / 2, 0, 0, 8]], root); tool.castShadow = true; return { o, tool, no: 0, ha: 0, on: false, was: null }; });
  const bodies = createBodies(THREE, { bear, four });   // weight, last hand on every body (Pip)
  let seen = 0, hot = 0, since = 9, last = -1; const v = new THREE.Vector3(), w = new THREE.Vector3(), sm = S.P.map(p => ({ x: p.x, y: p.y, z: p.z }));
  return { root, bear, four, bodies,
    events(ev) { S = now(); for (const e of ev) { if (e.e === 'poke') { bear.poke(1); since = 0; last = e.i; hot = e.hot ? 2 : S.bear.anger > S.bear.limit - .42 ? 1 : 0; if (e.hot) four.forEach((f, i) => { if (i !== e.i) f.no = 1.3; }); } else if (e.e === 'caught') four.forEach((f, i) => { if (i !== e.i) f.ha = 1.7; }); else if (e.e === 'wake') four.forEach(f => { f.no = f.ha = 0; }); } },
    frame(t, dt, cam) {
      if (now() !== S || S.t < seen) { S = now(); hot = 0; since = 9; S.P.forEach((p, i) => { Object.assign(sm[i], { x: p.x, y: p.y, z: p.z }); four[i].no = four[i].ha = 0; }); } seen = S.t; const B = S.bear; since += dt; const tgt = S.P[B.phase === 'hunt' || B.phase === 'wear' ? B.prey : B.look >= 0 ? B.look : 0];
      // the truth, but late: ear and eye come a third of a second after the poke, and after three seconds he pretends to sleep again
      const state = B.phase === 'tell' ? 'wiggle' : B.phase === 'hunt' ? 'up' : B.phase === 'wear' ? (B.pt < .75 ? 'up' : 'sulk') : hot && since > .32 && since < (hot > 1 ? 3 : 1.5) && !(B.act && B.act.t < B.act.len) ? 'stir' : B.hat >= 0 ? 'sulk' : 'sleep';
      bear.object.position.set(B.x, 0, B.z - .3 * (state === 'up' ? 0 : 1)); bear.object.rotation.y = B.yaw; bear.set({ state, anger: B.anger / Math.max(.3, B.limit), target: tgt ? { x: tgt.x, z: tgt.z } : null, act: B.act || null }); bear.frame(t, dt);
      S.P.forEach((p, i) => { const f = four[i], o = f.o, q = sm[i]; f.no -= dt; f.ha -= dt; const hat = p.hat > 0, k = 1 - Math.exp(-28 * dt); if (hat !== f.on) { f.on = hat; if (hat) { bear.seat.add(o.object); o.object.position.set(0, -.1, 0); } else { root.add(o.object); q.x = p.x; q.y = p.y; q.z = p.z; } }
        if (!hat) { q.x += (p.x - q.x) * k; q.y += (p.y - q.y) * k; q.z += (p.z - q.z) * k; o.object.position.set(q.x, q.y, q.z); o.object.scale.setScalar(1); } else o.object.scale.setScalar(1 / .84);
        const sp = Math.hypot(p.vx, p.vz), panic = B.phase === 'tell' || B.phase === 'hunt', d = Math.hypot(p.x - B.x, p.z - B.z), st = hat ? 'hat' : p.fly > 0 ? 'fly' : p.down > 0 ? 'down' : B.phase === 'hunt' && sp > .8 ? 'run' : f.ha > 0 ? 'cheer' : f.no > 0 ? 'no' : p.poke > 0 ? 'poke' : 'tiptoe';
        // the moment he has decided, everybody looks at US first
        let turn = null; if (cam && !hat && ((B.phase === 'tell' && B.pt < .5) || st === 'cheer')) { cam.getWorldPosition(v); turn = Math.max(-1.7, Math.min(1.7, wrap(Math.atan2(v.x - p.x, v.z - p.z) - p.yaw))); }
        o.set({ state: st, speed: sp, load: p.coins / 34, fear: B.phase === 'tell' ? 1 : panic ? .9 : st === 'no' ? .55 : hot > 1 && since < 2 ? .4 : 0, pants: p.pants, poke: p.poke, yaw: hat ? 0 : p.yaw, lx: hat ? 0 : p.lx, lz: hat ? 0 : p.lz, stuck: p.stuck, look: hat ? null : { x: B.x, y: panic ? 3.4 : 1.6, z: B.z + 2 }, turn, tool: !panic, mouth: 0, say: '' }); o.frame(t + i, dt); });
      bodies.frame(S, t, dt);
      // the feathers last, because the hands have moved
      S.P.forEach((p, i) => { const f = four[i], o = f.o, hat = p.hat > 0, d = Math.hypot(p.x - B.x, p.z - B.z);
        const show = !p.down && !p.fly && p.z < T.room.door && B.phase === 'sleep' && f.ha <= 0; f.tool.visible = show; if (show) { o.object.updateWorldMatrix(true, true); o.hand.getWorldPosition(v); f.tool.position.copy(v); if (hat) w.set(v.x + Math.sin(t * 2) * .3, v.y - 1.2, v.z + 1.4); else { const r = 2.1; w.set(B.x + (p.x - B.x) / (d || 1) * r * .4, .9 + .5 * Math.sin(t * 2 + i), B.z + (p.z - B.z) / (d || 1) * r * .4); } f.tool.lookAt(w); f.tool.translateZ(p.poke * .75 - .25); } });
    } };
}
