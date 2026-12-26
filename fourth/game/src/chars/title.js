// The title (Pip): the two stand before the couch and cannot leave each other alone until somebody picks up a controller. Letting go throws them into the game.
import * as THREE from 'three';
import { clamp, lerp, ease } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function createTitle(G, pair) {
  const F = pair.F, act = [0, 1].map(() => ({ front: V(0, 0, 1), up: V(0, 1, 0), look: V(0, 0, 1), wide: .16, stand: 1, hand: null, h: V(), crouch: 0 })), show = { act, face: [F.joy, F.joy], gaze: [null, null], ten: 0 }, eyes = [V(), V()];
  const C = V(), pos = V(), look = V(), p0 = V(), l0 = V(), lp = V(), ll = V(), dir = V(), me = [0, 1].map(() => ({ join: 9, ver: 0, spin: 9, hold: 0, was: false, hop: 0 }));
  let on = false, t = 0, quiet = 0, tight = 0, blend = -1, gap = .85, kind = '', kt = 0, n = 0; const T = { on: false, get kind() { return kind; } };
  // what they do while nobody comes; [name, seconds]
  const SHOW = [['hello', 4], ['quarrel', 7], ['sorry', 3], ['dance', 8], ['mine', 5], ['nap', 11]];
  G.events.on('join', e => { if (me[e.i]) me[e.i].join = 0; });
  function begin() { on = T.on = true; t = quiet = tight = kt = n = 0; gap = .85; kind = 'hello'; blend = -1; C.copy(G.duo.mid); const s = G.game.level?.spawn?.pos; if (s) C.copy(s); const g = G.physics.groundAt?.(C.x, C.y + 1, C.z, 3); if (g?.point) C.y = g.point.y; pair.reset(); pair.photo = show; for (const i of [0, 1]) { me[i].ver = pair.ver[i]; me[i].join = me[i].spin = 9; me[i].hold = 0; } }
  function leave() {
    on = false; T.on = G.game.state === 'playing'; pair.photo = null; const D = G.duo, thrown = tight > .3 || G.game.state === 'playing'; pair.reset(); if (G.game.state !== 'playing') { G.cam.override = null; return; }
    p0.copy(G.camera.position); l0.copy(look); G.cam.override = null; G.cam.snap?.(); blend = 0; if (thrown) { D.launch?.(0, V(-3.6, 9, -2)); D.launch?.(1, V(3.6, 9.6, -2)); for (const i of [0, 1]) { pair.mood.play(i, i ? 'panic' : 'joy', 1); G.fx.puff?.((i ? D.b : D.a).pos, 8); } }
  }
  T.frame = (dt, real) => {
    const st = G.game.state; if (st === 'title' && !on) begin(); else if (on && st !== 'title' && st !== 'paused') leave();
    if (blend >= 0) { /* from our picture into Juno's, while his camera already follows them */ blend += real / .85; G.cam.override = null; G.cam.frame(real, real); if (blend >= 1 || st !== 'playing') { blend = -1; if (!on) T.on = false; return; } const k = ease(clamp(blend)); lp.copy(G.camera.position); G.camera.getWorldDirection(dir); ll.copy(lp).addScaledVector(dir, 12); G.cam.override = { pos: lp.lerpVectors(p0, lp, k), look: ll.lerpVectors(l0, ll, k), fov: lerp(36, 46, k) }; return; }
    if (!on || dt <= 0) return; t += dt; if (pair.photo !== show) begin(); pair.mood.idle[0] = pair.mood.idle[1] = 0; const I = G.input.p, D = G.duo, held = [0, 1].map(i => I[i].joined && I[i].hold.down), some = I[0].joined || I[1].joined; if (held[0] !== held[1]) { const h = held[0] ? 0 : 1; if (I[1 - h].device === 'mate' || G.ui.armed) held[1 - h] = true; } const both = held[0] && held[1];
    tight += ((both ? 1 : 0) - tight) * (1 - Math.exp(-dt * (both ? 5 : 12)));
    let busy = held[0] || held[1]; for (const i of [0, 1]) { const m = me[i]; m.join += dt; m.spin += dt; m.hold += ((held[i] ? 1 : 0) - m.hold) * (1 - Math.exp(-dt * 12)); if (pair.ver[i] !== m.ver) { m.ver = pair.ver[i]; m.spin = 0; } if (m.join < 2 || m.spin < 1.6) busy = true; }
    if (busy) { quiet = 0; n = 0; kind = ''; kt = 0; } else { quiet += dt; if (!kind) { if (quiet > (some ? 1.2 : .4)) { n = 1; kind = SHOW[n][0]; kt = 0; } } else if ((kt += dt) > SHOW[n][1]) { n = (n + 1) % SHOW.length; kind = SHOW[n][0]; kt = 0; } }
    const tiny = innerHeight < 520 || G.camera.aspect < 1.1; const want = both ? (tiny ? 1 : 1.32) : kind === 'nap' || kind === 'sorry' ? .47 : kind === 'dance' ? .74 : kind === 'quarrel' ? .72 : .84; gap += (want - gap) * (1 - Math.exp(-dt * (both ? 6 : 5)));
    const sw = pair.swapped ? 1 : 0, beat = t * 7.6;   // the round one is player 0 unless they swapped
    for (const i of [0, 1]) {
      const a = act[i], m = me[i], sg = i ? 1 : -1, inn = -sg, q = i ? D.b : D.a, o = 1 - i, other = i ? D.a : D.b, round = (i === 0) !== !!sw; let hop = 0, face = F.calm, x = C.x + sg * gap; a.hand = null; a.crouch = 0; a.wide = .16; a.front.set(inn * .16, 0, 1); a.up.set(sg * .05 + Math.sin(t * 1.7 + i * 2) * .03, 1, 0); a.look.set(inn * .05, .04, 1); show.gaze[i] = null; const at = eyes[i].copy(pair.who[o].headTop), hang = () => a.h.set(q.pos.x + sg * .5, C.y + q.tall * .42, C.z + .12), up = (dx, y) => a.h.set(q.pos.x + sg * dx, C.y + q.tall * y, C.z + .25); a.hand = hang();
      if (kind === 'hello') { face = Math.sin(t * .9 + i) > -.2 ? F.joy : F.smug; a.hand = up(.55 + Math.sin(t * 9 + i) * .16, 1.02); a.up.x += Math.sin(t * 4.5 + i * 3) * .08; }
      else if (kind === 'quarrel') { const mine = Math.sin(kt * 2.4 + i * Math.PI) > 0; face = mine ? F.rage : F.jealous; a.front.set(inn, 0, .75); a.look.set(inn, 0, .55); a.up.x = inn * (mine ? .3 : -.12); show.gaze[i] = at; if (mine) { hop = Math.abs(Math.sin(t * 11)) * .07; a.hand = a.h.set(q.pos.x + inn * .75, C.y + q.tall * .82 + Math.sin(t * 15) * .1, C.z + .5); } else a.hand = a.h.set(q.pos.x + sg * .42, C.y + q.tall * .45, C.z + .2); }
      else if (kind === 'sorry') { const k = ease(clamp(kt)); face = round ? F.oops : kt < 1.2 ? F.jealous : F.kiss; a.up.x = inn * .24 * k; a.look.set(inn * .5, 0, 1); show.gaze[i] = at; }
      else if (kind === 'dance') { const b = Math.sin(beat); face = Math.sin(kt * .8 + i * 2) > .7 ? F.smug : F.joy; a.up.x = b * .24; a.crouch = .05 + Math.abs(b) * .14; a.front.set(Math.sin(beat / 2) * .6, 0, 1); a.hand = up(.45, .75 + .42 * Math.sin(beat + i * Math.PI)); a.wide = .2; }
      else if (kind === 'mine') { if (round) { face = F.smug; a.hand = up(.2, .5); a.crouch = .02; } else { face = F.want; a.look.set(inn * .8, -.2, .8); show.gaze[i] = at; a.up.x = inn * .16; a.hand = a.h.set(q.pos.x + inn * .5, C.y + 1.5 + Math.sin(t * 12) * .05, C.z + .45); } }
      else if (kind === 'nap') { const k = ease(clamp(kt * .7)); face = F.doze; a.up.x = inn * .34 * k + Math.sin(t * 1.4) * .02; a.crouch = .12 * k; a.look.set(inn * .4, -.55 * k, 1); m.z = (m.z || 0) - dt; if (k > .9 && m.z < 0) { m.z = 1.3; G.fx.zed?.(pair.who[i].headTop); } }
      // somebody pressed: hello, you! The other one looks at him
      if (me[o].join < 1.8 && m.join > me[o].join) { face = F.awe; a.look.set(inn * .7, 0, 1); show.gaze[i] = at; }
      if (m.join < 1.8) { face = F.joy; hop = Math.abs(Math.sin(m.join * 7)) * .3 * clamp(1.8 - m.join); a.front.set(0, 0, 1); a.look.set(0, .03, 1); a.up.set(0, 1, 0); a.hand = up(.4 + Math.sin(t * 16) * .18, 1.12); }
      // new hair: once round, and look at me
      if (m.spin < 1.6) { const k = clamp(m.spin / .5), an = k < 1 ? ease(k) * Math.PI * 2 * sg : 0; a.front.set(Math.sin(an), 0, Math.cos(an)); a.look.copy(a.front); a.up.set(sg * .08, 1, 0); face = F.smug; a.hand = a.h.set(q.pos.x + sg * .42, C.y + q.tall * .98, C.z + .15); }
      else if (me[o].spin < 1.4 && !held[i]) { face = Math.floor(me[o].ver) % 2 ? F.awe : F.jealous; a.look.set(inn * .8, 0, .8); show.gaze[i] = at; }
      // hold: he digs his heels in. Both: teeth, arms like a rope at a fair
      if (m.hold > .05) { const k = m.hold, j = Math.sin(t * 38 + i) * .03 * tight; a.front.set(inn * .55 * k, 0, 1); a.up.set(sg * (.2 + (tiny ? .22 : .42) * tight) * k + j, 1, 0); a.crouch = .12 * k; a.wide = .3; a.look.set(inn * .35, .02, 1); face = both ? F.strain : F.smug; show.gaze[i] = null; a.hand = a.h.set(q.pos.x + sg * (.75 + tight * .2), C.y + q.tall * (.75 + .1 * Math.sin(t * 9)), C.z + .1); hop = 0; }
      else if (held[o]) { face = F.oops; a.up.x = inn * .18; a.look.set(inn * .7, 0, .8); show.gaze[i] = at; }
      a.front.normalize(); a.look.normalize(); a.up.normalize(); show.face[i] = face; q.pos.set(x, C.y + hop, C.z); q.vel.set(0, 0, 0); q.yaw = 0;
    }
    show.ten = tight; const asp = G.camera.aspect, Z = Math.max(tiny && asp > 1.1 ? 8.8 : 7.3, 5.9 / asp); look.set(C.x + Math.sin(t * .23) * .12, C.y + 1.0, C.z); pos.set(C.x + Math.sin(t * .17) * .7, C.y + 1.55 + tight * -.15, C.z + Z - tight * .5); if (tight > .5) { pos.x += Math.sin(t * 43) * .012 * tight; look.y += Math.sin(t * 51) * .01 * tight; } G.cam.override = { pos, look, fov: 36 };
  };
  return T;
}
