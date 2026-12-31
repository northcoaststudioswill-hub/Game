// HOOK (Dov). A hoop does not pull him in, it holds: the clapper hangs in it, and as long as the throw button is held he swings on his rope. Let go and he flies on with all the speed he has. TAPPED it keeps him as well, and the next press (or a jump) lets him off just the same: a guest who only tapped shot past three times and called the mark a lie. A throw nobody had aimed that brushes a hoop is still only a short tug.
// It must not be better than ringing: a hoop carries FAR and flat (he leaves it at most about 2 m higher), a gong carries UP. A hoop cracks a shell once a swing, a gong gives the launch and the open hit. Hoops do not count in a chain, they do not break it either.
// Contract: moves/index.js. A hoop: K.entity({ type: 'hoop', pos: [x, y, z], pole?: [dx, dz] | false }) in a level file with move: 'hook'.
import * as THREE from 'three';
const MID = .75, H = Math.hypot, cl = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / Math.PI / 2);
export const HOOK = { g: 46, len: [3.4, 6.2], reel: 15, low: 17, top: 23, wide: 1.36, turn: 2.6, give: 2, up: 11.5, tap: .13, press: .2, breath: .4, tug: 11, slope: [10, 50], feet: .55, boots: 12 };   // gravity on the rope, its length, how fast it tightens (m/s), speed through the bottom at least and at most, how far it swings out (rad), how fast the stick turns it (rad/s), what letting go forwards adds, the highest way up he leaves with, seconds on the rope and seconds of pressing that are still a tap, how long a tapped swing cannot be let go of by the throw button, the tug of a throw nobody had aimed, degrees he leaves with, air under his boots, how fast he pushes off from a wall
export default function create(G) {
  let off = null; const T = HOOK, V = (x, y, z) => new THREE.Vector3(x, y, z), tmp = V(), body = V(), kicked = new Map(); let kick = 0, steps = 0, along = 0, on = null, r = 0, L = 0, a = 0, w = 0, dir = 0, side = 0, t = 0, Vb = 0, last = null, lastT = 0, P, down = 0, mark = null, tapped = false, said = 0, up = 0, offer = false;
  if (G.spawners) G.spawners.hoop = hoop;
  // the ground under the whole swing decides how long the rope may be
  function room(q, d) { let m = -1e9; for (let k = -5; k <= 6; k += 2.2) { const g = G.physics.groundAt(q.x + Math.sin(d) * k, q.y - .5, q.z + Math.cos(d) * k, 14); if (g) m = Math.max(m, g.point.y - Math.max(0, Math.abs(k) - 2) * .4); } return q.y - m - MID - T.feet; }
  function start(q) {
    if (last) { last.noAim = false; last = null; }     P = G.player; on = q; t = kick = along = 0; kicked.clear(); body.copy(P.pos); body.y += MID; const x = q.pos.x - body.x, z = q.pos.z - body.z, f = H(x, z), dy = q.pos.y - body.y; r = H(f, dy); dir = f > .8 ? Math.atan2(x, z) : Math.atan2(P.vel.x || P.facing.x, P.vel.z || P.facing.z); a = -Math.atan2(f, dy); side = 0;
    L = cl(Math.min(r * .8, room(q.pos, dir)), 1.6, T.len[1]); if (L > T.len[0] && L < r * .8) L = Math.max(T.len[0], L); const in_ = P.vel.x * Math.sin(dir) + P.vel.z * Math.cos(dir); Vb = cl(Math.max(in_ + 3, H(P.vel.x, P.vel.z) + 2), T.low, T.top); w = Math.max(in_, 9) / Math.max(r, 2);
  }
  // letting go: all his speed, that of the bottom of the swing and not what is left of it higher up; never straight down and never straight up; the stick may bend it a little
  function go(K) {
    const q = on; on = null; last = q; lastT = .35; const C = K.C; C.state = 'back'; const now = H(P.vel.x, P.vel.y, P.vel.z), v = Math.max(now, now > 5 ? Math.min(now + 6, Math.abs(Vb) * .95) : 0, 6), fx = Math.sin(dir), fz = Math.cos(dir), along = P.vel.x * fx + P.vel.z * fz; let s = along >= 0 ? 1 : -1, d = dir + (s < 0 ? Math.PI : 0);
    if (K.mag && kick <= 0) { const e = wrap(Math.atan2(K.wish.x, K.wish.z) - d); if (Math.abs(e) > 2) { d += Math.PI; s = -.6; } else d += cl(e, -.6, .6); }
    const flat = H(along, 0), e = cl(Math.atan2(P.vel.y, Math.max(.1, flat)) * 57.3, ...T.slope) / 57.3, full = (s === -.6 ? v * .6 : v + (P.vel.y > 0 ? T.give : 0)) + (q.carry ? cl(q.carry.x * Math.sin(d) + q.carry.z * Math.cos(d), 0, 5) : 0), up = Math.min(T.up, Math.sin(e) * full), far = Math.sqrt(Math.max(1, full * full - up * up));   // what may not go up goes forward
    if (G.town?.met?.('swing') === 0) G.town.meet('swing');
    P.vel.set(Math.sin(d) * far, up, Math.cos(d) * far); K.face(P.vel.x, P.vel.z); K.refill(); K.sure = .3; K.set('jump'); G.events.emit('hoop:let', { target: q, speed: full, angle: a * 57.3, pos: P.pos.clone() });
  }
  return {
    name: 'hook', get on() { return on; }, get angle() { return a; }, get length() { return L; }, start() { on = last = mark = null; down = 0; tapped = false; off ||= G.events.on('player:throw', e => { mark = e.target; }); }, end() { off?.(); off = null; if (last) last.noAim = false; on = last = null; },
    latch(q, K) {
      if (!q.hoop) return false; P = G.player; q.caught?.(); G.events.emit('hoop:catch', { target: q, pos: q.pos.clone() }); if (P.grounded) { P.pos.y += .05; K.lift(); } start(q); tapped = false; K.set('swing'); return true;
    },
    step(dt, ok, K) {
      const I0 = G.input.throw, was = down; down = I0.down ? down + dt : 0;
      if (last && (lastT -= dt) <= 0) { last.noAim = false; last = null; } if (!on) return false; const I = G.input, C = K.C; P = G.player;
      if (P.state !== 'swing' || !on.active || C.target !== on) { on = null; if (P.state === 'swing') K.set('air'); if (C.state === 'latched') C.state = 'back'; return false; }
      if (on.carry && on.carry.lengthSq() > .01) { body.copy(P.vel); P.vel.copy(on.carry); K.sweep(dt, true); P.vel.copy(body); }   // a hoop on a turning yard takes him along; how he swings under it stays as it is on a hoop that stands
      t += dt; C.pos.copy(on.pos); P.aimTarget = null; const q = on.pos;
      // TAPPED, not held: the hoop he had aimed at keeps him all the same, and the next press lets him off. Six presses a second must not hang him and drop him in one breath: until he is through the bottom of the swing a press does nothing
      if (ok && !tapped && !I.throw.down && on === mark && (t < T.tap || was > 0 && was < T.press)) { tapped = true; t = Math.max(t, dt); }
      if (tapped && ok) { if (I.throw.buffer > 0) { I.throw.buffer = 0; if (t > T.breath) { go(K); last.noAim = true; return false; } } }
      else if (!ok || !I.throw.down) { if (t < T.tap && ok) { const l = Math.max(.1, H(q.x - P.pos.x, q.z - P.pos.z)), x = (q.x - P.pos.x) / l, z = (q.z - P.pos.z) / l, s = Math.max(H(P.vel.x, P.vel.z), T.tug); on = null; last = C.target; lastT = .35; C.state = 'back'; P.vel.set(x * s, Math.max(P.vel.y, 8), z * s); K.refill(); K.sure = .2; K.set('jump'); } else go(K); if (last) last.noAim = true; return false; }   // this very slice he already jumps or throws again if he pressed
      if (I.jump.buffer > 0 || I.slam.buffer > 0) { go(K); last.noAim = true; return false; }
      // the plane of the swing turns with the stick; pulling back turns him round without a jerk
      along -= dt; if (K.mag && along <= 0) { let e = wrap(Math.atan2(K.wish.x, K.wish.z) - dir); if (Math.abs(e) > Math.PI / 2 + .25) { dir = wrap(dir + Math.PI); a = -a; w = -w; side = -side; e = wrap(e + Math.PI); } dir = wrap(dir + cl(e, -T.turn * dt, T.turn * dt)); }
      // a real pendulum, only that it never tires: what is missing to his speed comes back while he falls
      const r0 = r; r += cl(L - r, -T.reel * dt * (r > L + 3 ? 1.6 : 1), 5 * dt); w *= r0 / r; w -= T.g / r * Math.sin(a) * dt; const most = Math.min(Vb, Math.sqrt(2 * T.g * r * (1 - Math.cos(T.wide)))), E = .5 * (w * r) ** 2 + T.g * r * (1 - Math.cos(a)), W = .5 * most * most; if (E < W && Math.abs(w * r) > 1.5) w = Math.sign(w) * Math.sqrt((w * r) ** 2 + 2 * (W - E) * (1 - Math.exp(-9 * dt))) / r; else if (E > W * 1.06) w *= Math.exp(-1.2 * dt); if (Math.abs(a) > T.wide + .25 && a * w > 0) w *= Math.exp(-12 * dt); a += w * dt; side *= Math.exp(-7 * dt);
      const fx = Math.sin(dir), fz = Math.cos(dir), sa = Math.sin(a) * r; tmp.set(q.x + fx * sa - fz * side, q.y - Math.cos(a) * r - MID, q.z + fz * sa + fx * side); const px = P.pos.x, py = P.pos.y, pz = P.pos.z; P.vel.copy(tmp).sub(P.pos).multiplyScalar(1 / dt); if (P.vel.lengthSq() > 34 * 34) { P.vel.setLength(34); tmp.copy(P.pos).addScaledVector(P.vel, dt); const x = tmp.x - q.x, y = tmp.y + MID - q.y, z = tmp.z - q.z, f = x * fx + z * fz; r = H(f, y); a = Math.atan2(f, -y); side = -x * fz + z * fx; } K.sweep(dt, true); K.lift();
      // a wall is no end: met slantwise he runs along it, met straight he pushes off with both boots and swings back with speed
      kick -= dt; const off = P.pos.distanceTo(tmp); let vx = (P.pos.x - px) / dt, vy = (P.pos.y - py) / dt, vz = (P.pos.z - pz) / dt;
      if (off > .02) { let nx = P.pos.x - tmp.x, nz = P.pos.z - tmp.z; const hn = H(nx, nz), wall = hn > .015 && hn > Math.abs(P.pos.y - tmp.y) * .6, x = P.pos.x - q.x, y = P.pos.y + MID - q.y, z = P.pos.z - q.z, had = Math.abs(w * r); let f = x * fx + z * fz; side = -x * fz + z * fx; r = Math.max(1.4, H(f, y)); a = Math.atan2(f, -y);
        if (wall) { nx /= hn; nz /= hn; const s = Math.sign(w) || 1, into = -(fx * nx + fz * nz) * s;                 // 1 = straight at it, 0 = along it
          if (into > .72 && kick <= 0) { kick = .4; w = -s * Math.max(T.boots, had * .95) / r; vx = fx * w * r; vz = fz * w * r; vy = 2; Vb = Math.max(Vb, T.low + 1); G.cam?.shake?.(.1, .12); G.events.emit('hoop:wall', { pos: P.pos.clone(), normal: V(nx, 0, nz), run: false }); G.events.emit('player:step', { surface: 'stone', pos: P.pos }); }
          else if (into > 0 && kick <= .2) { const tx = -nz, tz = nx, k = Math.sign(fx * tx + fz * tz) || 1, d2 = Math.atan2(tx * k, tz * k); dir = wrap(dir + cl(wrap(d2 - dir), -9 * dt, 9 * dt)); f = x * Math.sin(dir) + z * Math.cos(dir); side = -x * Math.cos(dir) + z * Math.sin(dir); r = Math.max(1.4, H(f, y)); a = Math.atan2(f, -y); w = s * had * .998 / r; along = .3; if ((steps += had * dt) > 1.7) { steps = 0; G.events.emit('player:step', { surface: 'stone', pos: P.pos }); G.events.emit('hoop:wall', { pos: P.pos.clone(), normal: V(nx, 0, nz), run: true }); } } }
        else if (off > .1) { const n = (vx * fx * Math.cos(a) + vz * fz * Math.cos(a) + vy * Math.sin(a)) / r; w += (n - w) * Math.min(1, dt * 20); } }
      P.vel.set(vx, vy, vz); if (H(vx, vz) > 3) K.turn(vx, vz, dt, 10);
      // boots first through a shell. An armoured one clenches after the first crack: only the swing after the next bites again
      const sp = H(vx, vy, vz); if (sp > 7) for (const e of G.targets.list) if (e.kind === 'enemy' && e.active && !(t - (kicked.get(e) ?? -9) < 1.15) && H(e.pos.x - P.pos.x, e.pos.y - P.pos.y - .5, e.pos.z - P.pos.z) < e.radius + .7) { kicked.set(e, t); try { e.onRing?.({ pos: e.pos.clone(), radius: 3, power: .6, chain: P.chain, kind: 'kick', target: e, dir: P.vel.clone().normalize() }); } catch (x) { console.error('kick', x); } G.hitstop(.04); }
      return true;
    },
    // the word, once in a life: as long as he has never swung in this save it stands there while a hoop is marked, in every place that has hoops. After a tap a second one says how he gets off
    frame(dt) {
      if (G.TRY || !G.ui?.prompt || G.town?.met?.('swing') !== 0) { up = 0; return; } said -= dt || 0; if (!on) offer = false;
      if (on) { up = 0; if (tapped && t > T.breath && !offer) { offer = true; G.ui.prompt('throw', 'Let go', 9); } return; }
      const now = G.game.state === 'playing' && G.player?.mark?.hoop && (G.player.clapper.state === 'home' || G.player.clapper.state === 'back'); if (now) { up = .12; if (said <= 0) { said = 1; G.ui.prompt('throw', 'Swing', 1.6); } } else if (up > 0 && (up -= dt || 0) <= 0) { said = 0; G.ui.prompt(null); }   // it goes with the mark: it stands there only while a press really does it
    },
  };
  function hoop(def) {
    const pos = def.pos.isVector3 ? def.pos.clone() : V(...def.pos), object = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xd9a03c, metalness: .5, roughness: .35, emissive: 0xffe7a0, emissiveIntensity: .35 }), sw = new THREE.Group(), ring = new THREE.Mesh(new THREE.TorusGeometry(.95, .13, 8, 28), mat), bar = new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: .9 }); let glow = 0, turn = 0; object.position.copy(pos); object.add(sw); sw.add(ring); ring.castShadow = true;
    const pole = def.pole === false ? null : def.pole || [2.6, 0], add = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bar); m.position.set(x, y, z); m.castShadow = true; object.add(m); };
    if (pole) { const down = (def.down ?? pos.y + 1.6) + 1.6, len = H(...pole); add(.3, down, .3, pole[0], 1.6 - down / 2, pole[1]); const m = new THREE.Mesh(new THREE.BoxGeometry(len + .3, .22, .22), bar); m.position.set(pole[0] / 2, 1.5, pole[1] / 2); m.rotation.y = -Math.atan2(pole[1], pole[0]); object.add(m); add(.06, .7, .06, 0, 1.2, 0); } else add(.08, 14, .08, 0, 8, 0);
    const target = G.targets.add({ pos, radius: 1.5, kind: 'hook', hoop: true, bounce: 1, caught() { glow = 1; }, onRing() { glow = 1; } });
    return { object, target, frame() { const held = on === target, dt = .016; glow = Math.max(held ? .7 : 0, glow - dt * 2); mat.emissiveIntensity = .35 + .15 * Math.sin(G.time.t * 3.4 + pos.x) + glow * 1.6; turn += ((held ? dir : def.yaw ?? 0) - turn) * .2; ring.rotation.y = turn; sw.rotation.x = held ? 0 : Math.sin(G.time.t * 1.3 + pos.z) * .06; } };
  }
}
