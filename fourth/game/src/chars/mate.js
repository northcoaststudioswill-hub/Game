// The mate's body (Pip): a wind-up friend. A brass key turns in its back while the computer plays, and it shows what it is about to do before it does it.
import * as THREE from 'three';
import { clamp, ease, part, merge, cyl } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export function keyGeo() { const l = [part(cyl(.035, .035, .34, 8), 0xc98a1e, { r: [Math.PI / 2, 0, 0] })]; for (const s of [-1, 1]) l.push(part(new THREE.TorusGeometry(.15, .045, 7, 16), 0xffb81e, { p: [s * .17, 0, -.2] })); return merge(l); }
export function createMate(G, pair, mat) {
  const key = new THREE.Mesh(keyGeo(), mat), thumb = new THREE.Mesh(merge([part(new THREE.CapsuleGeometry(.05, .12, 3, 8), 0xfffaf0, {})]), mat); for (const m of [key, thumb]) { m.castShadow = m === key; m.visible = false; m.frustumCulled = false; G.scene.add(m); }
  const tell = { i: -1, k: 0, hand: V(), look: V(), lean: V(), crouch: 0, has: false, eyes: V() }, vel = V(), tmp = V(), t2 = V(); let seat = -1, pop = 0, sc = 0, T = 0, act = '', at = 0, since = 9, by = -1, got = false, wave = 6, silly = 0, was = '', last = ''; pair.tell = tell;
  const now = () => { const m = G.mate; if (m?.on && m.i != null) return m.i; const p = G.input.p; return p[0].device === 'mate' ? 0 : p[1].device === 'mate' ? 1 : -1; }, on = (n, f) => G.events.on(n, e => { try { if (seat >= 0) f(e || {}); } catch { } }), say = (a, len) => { act = a; at = len; };
  on('release', e => { by = e.by; since = 0; got = false; }); on('loot', e => { if (e.i !== seat) { pair.mood.play(seat, 'joy', 1.8); say('thumb', 1.8); got = true; } }); on('land', e => { if (e.i !== seat && by === seat && since > .4 && since < 5 && !got) { by = -1; pair.mood.play(seat, 'oops', 1.3); } }); on('catch', () => { got = true; say('thumb', 2); }); on('ours', () => { got = true; say('thumb', 2.4); }); on('wish:done', () => say('thumb', 2.4)); on('steward:freed', () => say('thumb', 1.4));
  return {
    get seat() { return seat; }, tell, frame(dt) {
      if (dt <= 0) return; const s = now(); T += dt; since += dt; at -= dt; wave -= dt;
      if (s !== seat) { if (seat >= 0 && s < 0 && sc > .5) { pop = 1.1; vel.set((Math.random() - .5) * 2, 7, -2); G.events.emit('mate:gone', { i: seat }); G.fx?.puff?.(key.position, 5); } else if (s >= 0) { pop = 0; sc = 0; pair.mood.play(s, 'awe', .7); G.events.emit('mate:here', { i: s }); } seat = s; act = ''; }
      if (pop > 0) { pop -= dt; vel.y -= 20 * dt; key.position.addScaledVector(vel, dt); key.rotation.x += dt * 14; key.rotation.z += dt * 9; key.scale.setScalar(Math.max(1e-3, clamp(pop * 3))); if (pop <= 0) key.visible = false; tell.i = -1; thumb.visible = false; return; }
      if (seat < 0) { key.visible = thumb.visible = false; tell.i = -1; tell.k = 0; return; }
      const w = pair.who[seat], q = seat ? G.duo.b : G.duo.a, o = q.partner, M = G.mate || {}, look = M.look || M.at, it = { ready: 'plant', point: 'aim', both: 'thing', help: 'rescue', silly: 'silly' }[M.act] || (M.act === 'follow' && M.look ? 'aim' : ''), B = w.B, st = q.state, hid = q.held === 'cannon'; sc += (1 - sc) * (1 - Math.exp(-dt * 8));
      // the key sits between the shoulders and runs down when he is idle, races when he works
      const work = q.planted || Math.hypot(q.vel.x, q.vel.z) > 2 ? 9 : 2.2 + 1.2 * Math.sin(T * 3); key.visible = !hid; key.userData.a = (key.userData.a || 0) + work * dt; tmp.copy(w.top).addScaledVector(w.U, -(w.s ? .3 : .34)).addScaledVector(w.F, -(w.s ? .2 : .5) - .14); key.position.copy(tmp); t2.copy(tmp).add(w.F); key.up.copy(w.U); key.lookAt(t2); key.rotateZ(key.userData.a); key.scale.setScalar(sc * (w.s ? 1.3 : 1.5));
      // what it says with its body
      if (M.act !== last) { last = M.act; if (last === 'thumb' && !(at > 0 && act === 'thumb')) say('thumb', 1.1); } if (it !== was) { if (it === 'silly') { silly = (silly + 1) % 4; say(['wave', 'spin', 'dance', 'wave'][silly], 2.4); } else if (it === 'rescue') pair.mood.play(seat, 'panic', .5); was = it; }
      if (wave < 0 && !it) { wave = 9 + Math.random() * 6; say('wave', 1.6); }
      const free = q.grounded && !/planted|tug|tumble|held|swung/.test(st), A = B.arm, sh = tmp.copy(w.top).addScaledVector(w.U, -.16).addScaledVector(w.side, -B.sh * .66); let k = 0; tell.has = false; tell.crouch = 0; tell.lean.set(0, 0, 0); tell.eyes.copy(o.pos).y += (o.tall ?? 1.6) * .85; thumb.visible = false;
      const ax = o.pos.x - q.pos.x, az = o.pos.z - q.pos.z, al = Math.hypot(ax, az) || 1;
      if (at > 0 && act === 'thumb' && !/tumble|held|swung/.test(st)) { k = 1; tell.has = true; tell.hand.copy(sh).addScaledVector(w.F, A * .55).addScaledVector(UP, A * .5).addScaledVector(w.side, -.1); thumb.visible = tell.k > .6; thumb.position.copy(w.hand).addScaledVector(UP, .16); tell.crouch = .04 + .04 * Math.sin(T * 14); }
      else if (it === 'plant' && free) { if (look) tell.eyes.copy(look); k = 1; tell.has = true; tell.hand.copy(sh).addScaledVector(w.side, -A * .92).addScaledVector(UP, A * .35); tell.crouch = .2; tell.lean.set(-ax / al * .22, 0, -az / al * .22); }
      else if (it === 'rescue' && !/held|tumble/.test(st)) { k = 1; tell.has = true; tell.hand.copy(sh).addScaledVector(UP, A * .9).addScaledVector(w.side, -A * .3 * Math.sin(T * 17)); }
      else if (/aim|thing/.test(it) && look) { k = 1; tell.has = true; tell.eyes.copy(look); t2.copy(look).sub(sh).normalize(); tell.hand.copy(sh).addScaledVector(t2, A * (.98 + .05 * Math.sin(T * 12))); }
      else if (at > 0 && act === 'wave' && free) { k = 1; tell.has = true; tell.hand.copy(sh).addScaledVector(UP, A * .85).addScaledVector(w.side, -A * (.3 + .3 * Math.sin(T * 13))); }
      else if (at > 0 && /spin|dance/.test(act) && free) { k = 1; tell.has = true; const b = Math.sin(T * 7.6); tell.hand.copy(sh).addScaledVector(UP, A * (.4 + .5 * b)).addScaledVector(w.side, -A * .5); tell.crouch = .06 + Math.abs(b) * .14; tell.lean.set(-w.F.z * b * .3, 0, w.F.x * b * .3); }
      tell.i = seat; tell.k += (k - tell.k) * (1 - Math.exp(-dt * (k ? 18 : 8)));
    },
  };
}
