// The china guard. (Knox)
//   shield: "you will not come through the front". He plants when you charge, and a planted man cannot turn. Go round him.
//   spear:  longer, meaner, and wide open for a second after he thrusts. Make him miss.
// The rule both obey: front = stopped dead. Side, back, off balance, from above, or with a table = broken.
import * as THREE from 'three';
import { vec, TELL } from './index.js';
import { facing } from './facing.js';
const clamp = THREE.MathUtils.clamp, PI2 = Math.PI * 2, v = new THREE.Vector3();
const K = {
  shield: { r: .55, h: 1.9, walk: 2.3, turn: 2.5, see: 16, keep: 2.2, reach: 2.7, tell: .8, strike: .22, recover: 1, cracks: 4, front: .34, plantAt: 9, plant: .95, cool: 1.1, knock: 11, value: 85, name: 'China guard' },
  spear: { r: .5, h: 1.9, walk: 2.5, turn: 2.8, see: 18, keep: 3.8, reach: 4.9, tell: .85, strike: .2, recover: 1.35, cracks: 4, front: .5, plantAt: 11, plant: .85, cool: 1.3, knock: 15, value: 95, name: 'China lancer' },
};
// Mended: slower, more patient, and two kicks take him apart again.
const SLOW = { walk: 2, turn: 1.7, tell: .85, recover: 1.7, cool: 1.6, cracks: 4, plantAt: 6, value: 260 };
const diff = (a, b) => { let e = (a - b) % PI2; if (e > Math.PI) e -= PI2; if (e < -Math.PI) e += PI2; return e; };

export function installGuards(G, F) {
  for (const kind of ['shield', 'spear']) G.spawners['guard_' + kind] = G.spawners[kind] = def => make(kind, def);
  G.spawners.guard = def => make(def.kind || 'shield', def);

  function make(kind, def) {
    const mended = def.mended ?? G.game.phase === 'down', T = mended ? { ...K[kind], ...SLOW } : K[kind], type = 'guard_' + kind, home = vec(def.pos), model = G.chars.creature(type, { mended }), object = model.object, pos = object.position; pos.copy(home);
    const E = { type, kind, T, pos, r: T.r, state: 'idle', t: 0, yaw: def.yaw ?? 0, dead: false, mended, cracks: 0, broken: [], token: false }, maxCracks = Math.max(1, T.cracks - (def.ease || 0)); let cool = .4 + (def.order || 0) * .6, awake = !!def.awake, hitDone = false, contact = 0, blocks = 0, riposte = false, walkT = 0, flash = 0;
    const go = s => { if (s !== 'thrust' && s !== 'recover') riposte = false; if (E.token && s !== 'thrust') { E.token = false; F.tokens = Math.max(0, F.tokens - 1); } E.state = s; E.t = 0; hitDone = false; };
    // off balance: no front any more
    E.open = () => E.state === 'recover' || E.state === 'stagger' || (E.state === 'idle' && !awake);
    // is a point in front of him? cos of the angle against the width of his guard
    E.fronts = p => { const dx = p.x - pos.x, dz = p.z - pos.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(E.yaw) + dz * Math.cos(E.yaw)) / d > T.front; };
    E.reset = () => { if (!E.dead) { pos.copy(home); E.yaw = def.yaw ?? 0; go('idle'); cool = 1; } };
    function crack(n = 1, dir = null) {
      E.cracks += n; model.hit?.(); const parts = kind === 'shield' ? ['armL', 'head', 'shield'] : ['armL', 'head', 'spear']; E.broken = parts.slice(0, Math.floor(E.cracks / maxCracks * 2.99)); G.events.emit('foe:hit', { type, pos: pos.clone(), part: E.broken.at(-1) || null, cracks: E.cracks });
      G.fx.shards?.(v.copy(pos).setY(pos.y + 1.2).clone(), { colour: 0x2450d8, n: 4, dir, speed: 5, size: .15 }); if (E.cracks >= maxCracks) smash(dir, 8); return E.dead;
    }
    function smash(dir, speed = 10, how = 'charge') {
      if (E.dead) return; if (how === 'charge' || how === 'landing') G.player.cup?.bump?.(.55, 'collision');   // with a teacup on your horn, winning by force is losing
      if (E.token) { E.token = false; F.tokens = Math.max(0, F.tokens - 1); } E.dead = true; E.state = 'dead'; object.visible = false; const p = pos.clone(); p.y += .9;
      G.game.stats.foes++; G.game.ring(type, T.value); G.fx.shards?.(p, { colour: mended ? 0xf0b01e : 0xf2468c, n: G.stock.pieces?.foe(type, pos, E.yaw, dir, speed) ? 8 : 26, dir, speed, size: .3, h: 1.9, r: .5 }); G.art.paint?.(pos.clone(), 1.5, mended ? 0xf0b01e : 0xf2468c); G.events.emit('foe:break', { type, pos: pos.clone(), how, dir }); G.events.emit('smash', { type, mat: 'china', pos: pos.clone(), value: T.value, weight: 11, dir, speed, src: how });
    }
    E.smash = smash; E.rise = () => { go('stagger'); E.t = 1; };
    E.shock = ({ power, source, d, dir }) => {
      if (E.dead) return; if (source === 'missile') { if (kind === 'shield' && !E.open() && E.fronts(v.copy(pos).addScaledVector(dir, -2)) && !E.lostShield) { E.lostShield = true; crack(2, dir); if (!E.dead) go('stagger'); return; } return smash(dir, power, source); }
      if (source === 'fall') { if (power >= 4 && E.state !== 'thrust') { go('stagger'); E.t = .9; } return; }
      if (source === 'stomp') { if (d < 1.7) return smash(dir, 10, source); return go('stagger'); }
      if (source === 'kick') { crack(2, dir); if (!E.dead) go('stagger'); return; }
      if (power >= 11) smash(dir, power, source); else go('stagger');
    };

    // ---- the bull arrives
    function meet() {
      const P = G.player, nose = P.nose || v.copy(P.facing).multiplyScalar(.95).add(P.pos), dn = Math.hypot(nose.x - pos.x, nose.z - pos.z), db = Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z), dy = P.pos.y - pos.y; if (dy > 2 || dy < -1.8) return;
      const headFirst = dn < .72 + T.r, body = db < .95 + T.r; if (!headFirst && !body) { contact = 0; return; }
      if (['clonk', 'hurt', 'dead', 'cine'].includes(P.state)) { shoveOut(P, db); return; }
      const sp = P.speed, dir = v.copy(P.vel).setY(0).normalize().clone(), front = E.fronts(P.pos) && !E.open();
      if (dy > .7 && P.vel.y < 0) return smash(dir, 9, 'landing');            // hooves first, from above
      if (!front) { if (sp > 6.5 || P.state === 'butt' || P.state === 'kick') { if (P.state === 'butt' && sp < 10.5) { if (contact <= 0) { contact = .45; crack(1, dir); if (!E.dead) { go('stagger'); E.t = .8; } } } else smash(dir, sp, 'charge'); } else shoveOut(P, db); return; }
      // the front. No.
      if (kind === 'spear' && (E.state === 'plant' || E.state === 'tell' || E.state === 'thrust') && sp > 11) { if (G.time.t - F.lastHurt < F.grace() && !E.mended) { if (contact <= 0) { contact = .5; P.clonk?.({ from: pos.clone() }); } } else if (F.strike(E, { knock: T.knock + sp * .35 })) { crack(1); if (!E.dead) go('recover'); } return; }
      if (sp > 7 && contact <= 0) { contact = .5; if (P.clonk?.({ from: pos.clone() }) !== false) { G.events.emit('foe:block', { type, pos: pos.clone() }); model.hit?.(); if (++blocks % 2 === 0) crack(1); if (!E.dead && E.state !== 'thrust' && G.time.t - F.lastHurt < F.grace()) { go('plant'); cool = .6; } else if (!E.dead && E.state !== 'thrust') { go('tell'); riposte = true; G.events.emit('foe:tell', { type, pos: pos.clone(), time: .7 }); } } }   // he takes it on the shield and answers
      shoveOut(P, db);
    }
    function shoveOut(P, d) { const need = .95 + T.r - d; if (need <= 0) return; const x = (P.pos.x - pos.x) / (d || 1), z = (P.pos.z - pos.z) / (d || 1); P.pos.x += x * need * .7; P.pos.z += z * need * .7; const into = P.vel.x * x + P.vel.z * z; if (into < 0) { P.vel.x -= x * into; P.vel.z -= z * into; } }

    function walk(speed, dt) {                                      // never off an edge, never through heavy furniture or a wall
      const dx = Math.sin(E.yaw) * Math.sign(speed), dz = Math.cos(E.yaw) * Math.sign(speed), s = Math.abs(speed) * dt, nx = pos.x + dx * s, nz = pos.z + dz * s; const g = G.physics.groundAt(nx + dx * .5, pos.y + .8, nz + dz * .5, 1.6); if (!g || g.point.y < pos.y - .6) return false;
      if ((walkT += dt) > .1) { walkT = 0; E.blockedBy = G.stock.near(v.set(nx + dx * .4, pos.y, nz + dz * .4), T.r).find(i => (i.D.w >= 11 || i.D.loose) && !i.st) || null; const w = G.physics.raycast(v.set(pos.x, pos.y + .9, pos.z), new THREE.Vector3(dx, 0, dz), T.r + .4); E.wall = !!w; }
      if (E.blockedBy?.alive) { const o = E.blockedBy, side = Math.sign((o.pos.x - pos.x) * dz - (o.pos.z - pos.z) * dx) || 1; pos.x += -dz * side * s * -1; pos.z += dx * side * s * -1; return false; } if (E.wall) return false; pos.x = nx; pos.z = nz; pos.y += (g.point.y - pos.y) * .3; return true;
    }

    function step(dt) {
      if (E.dead) return; E.t += dt; cool -= dt; contact -= dt; const P = G.player, dx = P.pos.x - pos.x, dz = P.pos.z - pos.z, d = Math.hypot(dx, dz), dy = Math.abs(P.pos.y - pos.y), live = F.playing(); if (d > 45 || dy > 8) return;
      const want = Math.atan2(dx, dz), turn = rate => { E.yaw += clamp(diff(want, E.yaw), -rate * dt, rate * dt); };
      if (!awake) { if (live && d < (def.see ?? T.see) && dy < 2.5) { awake = true; cool = .8; go('march'); } }
      else if (E.state === 'idle' || E.state === 'march') {
        if (!live) { if (E.state !== 'idle') go('idle'); } else {
          turn(T.turn); if (E.state === 'idle') go('march'); const coming = P.speed > 10.5 && d < T.plantAt + P.speed * .15 && (P.vel.x * -dx + P.vel.z * -dz) / (P.speed * d || 1) > .8;
          if (coming) go('plant');
          else if (d < T.reach && Math.abs(diff(want, E.yaw)) < .5 && cool <= 0 && F.turn(E)) { go('tell'); E.token = true; F.tokens++; F.lastTell = G.time.t; G.events.emit('foe:tell', { type, pos: pos.clone(), time: T.tell }); }
          else if (d > T.keep) walk(T.walk, dt); else if (d < T.keep * .6) walk(-T.walk * .6, dt);
        }
      } else if (E.state === 'plant') { turn(.35); if (E.t > T.plant && !(P.speed > 10.5 && d < 5)) go('march'); if (E.t > 1.9) go('march'); }     // feet set: he can hardly turn. This is your moment to swerve.
      else if (E.state === 'tell') { turn(E.t < T.tell * .45 ? 2 : .1); if (!riposte && E.t > T.tell - .3 && G.player.state === 'clonk') E.t = T.tell - .3; if (E.t >= (riposte ? .7 : T.tell)) go('thrust'); }
      else if (E.state === 'thrust') { if (E.t < T.strike * .8) walk((kind === 'spear' ? 4 : 5) + (riposte ? 6 : 0), dt); if (!hitDone && d < T.reach + .15 && dy < 1.5 && Math.abs(diff(want, E.yaw)) < .45) { if (F.strike(E, { knock: T.knock })) hitDone = true; } if (E.t >= T.strike) go(hitDone ? 'march' : 'recover'); if (E.state === 'march') cool = T.cool; }
      else if (E.state === 'recover') { if (E.t > T.recover) { cool = T.cool; go('march'); } }
      else if (E.state === 'stagger') { if (E.t > 1.7) { cool = T.cool * .6; go('march'); } }
      if (live) meet();
    }
    function frame() {
      print.frame(awake); if (E.dead) return; object.rotation.y = E.yaw; const s = E.state, k = s === 'tell' ? E.t / T.tell : s === 'thrust' ? E.t / T.strike : s === 'recover' ? E.t / T.recover : s === 'stagger' ? E.t / 1.7 : s === 'plant' ? Math.min(1, E.t / .18) : 0;
      flash = s === 'tell' ? 1 : 0; model.set({ anim: s === 'tell' ? 'plant' : s, k: clamp(k, 0, 1), t: E.t, dir: G.player.pos, speed: s === 'march' ? T.walk : 0, broken: E.broken, tell: flash }); if (sign) { sign.visible = !!flash; }
    }
    // stand-in gear until Pip's guard has his own
    let sign = null; if (!model.weapon) { const w = new THREE.Mesh(kind === 'shield' ? new THREE.BoxGeometry(1, 1.2, .12).translate(0, 1.05, .62) : new THREE.CylinderGeometry(.05, .05, 3.4, 6).rotateX(Math.PI / 2).translate(.3, 1.1, 1.6), G.art.material(kind === 'shield' ? 'cobalt' : 'brass')); sign = new THREE.Mesh(new THREE.ConeGeometry(.3, .6, 6).rotateX(Math.PI).translate(0, 2.6, 0), new THREE.MeshBasicMaterial({ color: TELL })); sign.visible = false; object.add(w, sign); }
    const print = facing(G, E, Math.acos(T.front)); object.scale.setScalar(1.18);
    F.list.add(E); if (awake) go('march'); frame();
    return { object, ctl: E, step, frame, dispose() { F.list.delete(E); if (E.token) F.tokens = Math.max(0, F.tokens - 1); E.dead = true; print.dispose(); model.dispose?.(); } };
  }
}
