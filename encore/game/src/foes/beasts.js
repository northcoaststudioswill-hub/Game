// Dancer, tiger, teapot, gnome. (Knox)  One question each:
//   dancer: she steps aside for a straight line. Come in a curve, or come twice.     tiger: he charges back. Let him pass, then take his flank.
//   teapot: leave her alone and the floor gets hot.                                   gnome: he puts a rake down. You know what happens.
import * as THREE from 'three';
import { vec, TELL } from './index.js';
import { facing } from './facing.js';
const clamp = THREE.MathUtils.clamp, PI2 = Math.PI * 2, v = new THREE.Vector3(), diff = (a, b) => { let e = (a - b) % PI2; if (e > Math.PI) e -= PI2; if (e < -Math.PI) e += PI2; return e; };
const K = {
  // charge her and she takes your horn and waltzes you round, so you gallop off the wrong way. Stop short and butt her, or come in a drift.
  dancer: { r: .45, walk: 3.4, see: 17, keep: 2.4, reach: 2.6, tell: .75, strike: .55, recover: 1.05, cool: 1.2, value: 140, colour: 0xf2468c, n: 22 },
  tiger: { r: .75, walk: 3.2, see: 19, keep: 6.5, reach: 9, tell: .85, strike: .8, recover: 1.5, cool: .7, value: 480, colour: 0xf57c1f, n: 34 },
  teapot: { r: .55, walk: 1.2, see: 20, keep: 9, reach: 16, tell: .85, strike: .25, recover: 1.2, cool: 1.9, value: 120, colour: 0xf0b01e, n: 24 },
  gnome: { r: .38, walk: 2.6, see: 13, keep: 2.6, reach: 0, tell: 0, strike: 0, recover: 1, cool: 1, value: 19, colour: 0x149a5a, n: 12 },
};

export function installBeasts(G, F) {
  for (const type of Object.keys(K)) G.spawners[type] = def => make(type, def);

  function make(type, def) {
    const T = K[type], home = vec(def.pos), model = G.chars.creature(type, { mended: def.mended ?? G.game.phase === 'down' }), object = model.object, pos = object.position; pos.copy(home);
    const E = { type, kind: type, T, pos, r: T.r, state: 'idle', t: 0, yaw: def.yaw ?? 0, dead: false, token: false, vel: new THREE.Vector3() }; let awake = !!def.awake, cool = .6 + (def.order || 0) * .6, hit = false, step2 = 0, stepDir = 1, contact = 0, blocks = 0, dizzy = 0;
    const go = s => { if (E.token && s !== 'thrust') { E.token = false; F.tokens = Math.max(0, F.tokens - 1); } E.state = s; E.t = 0; hit = false; };
    E.open = () => E.state === 'recover' || E.state === 'stagger' || (E.state === 'idle' && !awake); E.fronts = () => false; E.reset = () => { if (!E.dead) { pos.copy(home); E.yaw = def.yaw ?? 0; go('idle'); cool = 1; } };
    E.smash = (dir, speed = 9, how = 'charge') => {
      if (E.dead) return; if (E.token) { E.token = false; F.tokens = Math.max(0, F.tokens - 1); } E.dead = true; E.state = 'dead'; object.visible = false; const p = pos.clone(); p.y += T.r * 1.4;
      G.game.stats.foes++; G.game.ring(type === 'teapot' ? 'pot_walker' : type, T.value); G.fx.shards?.(p, { colour: T.colour, n: G.stock.pieces?.foe(type, pos, E.yaw ?? object.rotation.y, dir, speed) ? 7 : T.n, dir, speed, size: .28, h: 1.4, r: T.r }); G.art.paint?.(pos.clone(), 1 + T.r, T.colour); G.events.emit('foe:break', { type, pos: pos.clone(), how, dir }); G.events.emit('smash', { type, mat: type === 'gnome' ? 'terracotta' : 'china', pos: pos.clone(), value: T.value, weight: 11, dir, speed, src: how });
    };
    E.shock = ({ power, source, d, dir }) => { if (E.dead) return; if (source === 'fall') { if (E.state !== 'thrust') { go('stagger'); E.t = .8; } return; } if (source === 'stomp' && d > 2.2 && type === 'tiger') return go('stagger'); if (source === 'kick' && type === 'tiger') return go('stagger'); E.smash(dir, power, source); };
    const walkable = (x, z) => { const g = G.physics.groundAt(x, pos.y + .9, z, 1.8); return g && g.point.y > pos.y - .7 ? g.point.y : null; };
    function walk(dx, dz, sp, dt) { const s = sp * dt, nx = pos.x + dx * s, nz = pos.z + dz * s, y = walkable(nx + dx * .5, nz + dz * .5); if (y === null) return false; if ((step2 += dt) > .1) { step2 = 0; E.stop = G.stock.near(v.set(nx + dx * .4, pos.y, nz + dz * .4), T.r).some(i => (i.D.w >= 11 || i.D.loose) && !i.st) || !!G.physics.raycast(v.set(pos.x, pos.y + .7, pos.z), new THREE.Vector3(dx, 0, dz), T.r + .4 + s); } if (E.stop) return false; pos.x = nx; pos.z = nz; pos.y += (y - pos.y) * .35; return true; }

    const solid = (P, dx, dz, d) => { const need = .95 + T.r - d; if (need > 0) { P.pos.x += dx / d * need * .8; P.pos.z += dz / d * need * .8; } const into = (P.vel.x * dx + P.vel.z * dz) / d; if (into < 0) { P.vel.x -= dx / d * into; P.vel.z -= dz / d * into; } };
    function meet(dx, dz, d) {
      const P = G.player, nose = P.nose || P.pos, dy = P.pos.y - pos.y; if (dy > 2 || dy < -1.6 || (d > .95 + T.r && Math.hypot(nose.x - pos.x, nose.z - pos.z) > .72 + T.r)) return; if (['clonk', 'hurt', 'dead', 'cine'].includes(P.state)) return;
      const dir = v.copy(P.vel).setY(0).normalize().clone(), front = Math.cos(diff(Math.atan2(dx, dz), E.yaw)) > .55;
      if (dy > .6 && P.vel.y < 0) return E.smash(dir, 9, 'landing');
      if (type === 'gnome') { if (front && E.state === 'plant' && P.speed > 9) { if (contact <= 0) { contact = .8; P.clonk?.({ from: pos.clone() }); G.events.emit('foe:block', { type, pos: pos.clone() }); go('recover'); } return; } if (P.speed > 2) E.smash(dir, P.speed); return; }
      if (type === 'tiger' && E.state === 'thrust' && front) { if (!hit) { hit = true; if (++blocks % 7 === 0) return E.smash(dir, 12); if (G.time.t - F.lastHurt < F.grace() || P.hurt({ damage: 1, from: pos.clone(), knock: 13 }) === false) P.clonk?.({ from: pos.clone() }); E.vel.multiplyScalar(.3); } solid(P, dx, dz, d); return; }
      if (type === 'tiger' && front && !E.open() && P.speed > 7) { if (contact <= 0) { contact = .5; if (++blocks % 7 === 0) return E.smash(dir, 12); if (G.time.t - F.lastHurt > F.grace() && P.hurt({ damage: 1, from: pos.clone(), knock: 11 + P.speed * .3 }) !== false) cool = .3; else P.clonk?.({ from: pos.clone() }); G.events.emit('foe:block', { type, pos: pos.clone() }); } solid(P, dx, dz, d); return; }   // teeth first
      if (type === 'dancer' && (E.state === 'thrust' || E.state === 'sidestep')) return;       // her spin does its own hurting
      if (P.speed > (type === 'tiger' ? 8 : 5) || P.state === 'butt' || P.state === 'kick') { if (type === 'tiger' && P.state === 'butt' && !E.open()) return go('stagger'); E.smash(dir, P.speed); }
    }
    function twirl(P) { const a = -stepDir * 2.3, c = Math.cos(a), s = Math.sin(a), x = P.vel.x, z = P.vel.z; P.vel.x = x * c + z * s; P.vel.z = -x * s + z * c; P.yaw += a; P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); G.cam?.shake?.(.25, .25); G.fx.burst?.('ring', P.pos.clone()); G.events.emit('dance', { pos: pos.clone() }); }
    function step(dt) {
      if (E.dead) return; E.t += dt; cool -= dt; contact -= dt; dizzy = Math.max(0, dizzy - dt * .3); const P = G.player, dx = P.pos.x - pos.x, dz = P.pos.z - pos.z, d = Math.hypot(dx, dz) || 1, dy = Math.abs(P.pos.y - pos.y), live = F.playing(); if (d > 45 || dy > 8) return;
      const want = Math.atan2(dx, dz), turn = r => { E.yaw += clamp(diff(want, E.yaw), -r * dt, r * dt); }, head = P.speed > 10.5 && (P.vel.x * -dx + P.vel.z * -dz) / (P.speed * d) > .88;
      if (!awake) { if (live && d < (def.see ?? T.see) && dy < 2.5) { awake = true; cool = .8; go('march'); } }
      else if (E.state === 'idle' || E.state === 'march') {
        if (!live) go('idle'); else {
          if (E.state === 'idle') E.state = 'march'; turn(type === 'tiger' ? 3.5 : 5);
          if (type === 'dancer' && head && d < 2.7 + P.speed * .135 && P.state !== 'drift' && contact <= 0) { contact = .36; dizzy += 1; const s = Math.sign(P.vel.x * dz - P.vel.z * dx) || 1, n = Math.hypot(P.vel.x, P.vel.z); stepDir = s; E.vel.set(-P.vel.z / n * -s, 0, P.vel.x / n * -s); go('sidestep'); }
          else if (type === 'gnome' && head && d < 9) go('plant');
          else if (type === 'tiger' && head && d < 13 && d > 5 && cool <= .6 && F.turn(E)) { go('tell'); E.t = T.tell - .7; E.token = true; F.tokens++; F.lastTell = G.time.t; G.events.emit('foe:tell', { type, pos: pos.clone(), time: .7 }); }   // you charge, he charges
          else if (T.reach && d < T.reach && (type !== 'tiger' || d > 3) && Math.abs(diff(want, E.yaw)) < .35 && cool <= 0 && F.turn(E)) { go('tell'); E.token = true; F.tokens++; F.lastTell = G.time.t; if (type === 'teapot') aim(); G.events.emit('foe:tell', { type, pos: pos.clone(), time: T.tell }); }
          else if (d > T.keep) walk(dx / d, dz / d, T.walk, dt); else if (d < T.keep * .7 && type !== 'gnome' && type !== 'teapot') walk(-dx / d, -dz / d, T.walk * .8, dt); else if (type === 'tiger') walk(-dz / d, dx / d, T.walk * .7, dt);
        }
      } else if (E.state === 'sidestep') { walk(E.vel.x, E.vel.z, 12.5, dt); E.yaw = want; if (!hit && P.speed > 10.5 && E.t > .05 && d < 3 && dy < 1.4 && P.state !== 'drift') { hit = true; twirl(P); } if (E.t > .3) { cool = .3; if (dizzy >= 4) { dizzy = 0; go('stagger'); } else go('march'); } }   // out of the way, and she hands you on, facing the wrong way
      else if (E.state === 'plant') { if (E.t > 1.2) go('march'); }
      else if (E.state === 'tell') { if (E.t < T.tell * .45) turn(3.5); if (E.t >= T.tell) { go('thrust'); E.vel.set(Math.sin(E.yaw), 0, Math.cos(E.yaw)); if (type === 'teapot') pour(); } }
      else if (E.state === 'thrust') {
        if (type === 'dancer') { walk(E.vel.x, E.vel.z, 4.5, dt); if (!hit && d < 2.25 && dy < 1.4 && P.hurt({ damage: 1, from: pos.clone(), knock: 9 }) !== false) hit = true; }
        else if (type === 'tiger') { const k = E.t / T.strike; if (!walk(E.vel.x, E.vel.z, 15 * (1 - k * .5), dt) && E.t > .15) { G.fx.burst?.('clonk', pos.clone()); G.stock.blast({ pos: pos.clone().addScaledVector(E.vel, 1.4), radius: 1.2, power: 12, dir: E.vel.clone(), source: 'tiger' }); go('stagger'); } else G.stock.near(pos, T.r).forEach(i => { if (i.D.w === 0 && !i.D.loose && i.alive && !i.st) G.stock.smash(i, { dir: E.vel.clone(), speed: 9, src: 'tiger' }); }); }
        if (E.state === 'thrust' && E.t >= T.strike) { if (type === 'tiger' && hit) { cool = .8; go('march'); } else go('recover'); }   // a bite that lands leaves no opening
      } else if (E.state === 'recover' || E.state === 'stagger') { if (E.t > (E.state === 'recover' ? T.recover : 1.7)) { cool = T.cool; go('march'); } }
      if (live) meet(dx, dz, d);
    }
    // ---- hot tea: a slow arc to where you are going, a tomato ring where it lands, a puddle that stays a moment
    let mark = null; const at = new THREE.Vector3();
    function aim() { const P = G.player; at.copy(P.pos).addScaledVector(P.vel, .55); const y = walkable(at.x, at.z); at.y = (y ?? pos.y) + .04; mark ??= ringMesh(); mark.position.copy(at); mark.visible = true; }
    function pour() { G.addEntity(tea(pos.clone().setY(pos.y + 1.1), at.clone(), mark)); mark = null; }
    function frame() {
      print?.frame(awake); if (E.dead) return; object.rotation.y = E.yaw; object.position.y = pos.y; const s = E.state, k = s === 'tell' ? E.t / T.tell : s === 'thrust' ? E.t / T.strike : s === 'recover' ? E.t / T.recover : s === 'stagger' ? E.t / 1.7 : s === 'sidestep' ? E.t / .3 : s === 'plant' ? Math.min(1, E.t / .15) : 0;
      model.set({ anim: type === 'tiger' && s === 'thrust' ? 'pounce' : s, k: clamp(k, 0, 1), t: E.t, dir: G.player.pos, speed: s === 'march' ? T.walk : 0, side: stepDir, tell: s === 'tell' ? 1 : 0 });
    }
    const print = type === 'teapot' ? null : facing(G, E, { dancer: 3.14, tiger: .99, gnome: .99 }[type]); object.scale.setScalar(1.18);
    F.list.add(E); if (awake) go('march'); frame();
    return { object, ctl: E, step, frame, dispose() { F.list.delete(E); if (E.token) F.tokens = Math.max(0, F.tokens - 1); E.dead = true; if (mark) G.scene.remove(mark); print?.dispose(); model.dispose?.(); } };
  }
  const flat = () => flat.m ??= new THREE.MeshBasicMaterial({ color: TELL }), geoR = new THREE.RingGeometry(1.15, 1.4, 28).rotateX(-Math.PI / 2), geoD = new THREE.CircleGeometry(1.35, 24).rotateX(-Math.PI / 2), geoB = new THREE.SphereGeometry(.26, 10, 8);
  function ringMesh() { const m = new THREE.Mesh(geoR, flat()); G.scene.add(m); return m; }
  function tea(from, to, mark) {
    const object = new THREE.Mesh(geoB, flat()), T = .85; let t = 0, wet = 0; object.position.copy(from); const pool = new THREE.Mesh(geoD, flat.p ??= new THREE.MeshBasicMaterial({ color: 0x8a3a12 })); pool.visible = false; G.scene.add(pool); let done = false;
    const e = { object, step(dt) { t += dt; const P = G.player; if (!wet) { const k = t / T; object.position.lerpVectors(from, to, Math.min(1, k)); object.position.y += Math.sin(Math.min(1, k) * Math.PI) * 3.2; if (k >= 1) { wet = .001; object.visible = false; if (mark) G.scene.remove(mark); pool.position.copy(to); pool.visible = true; G.events.emit('tea:splash', { pos: to.clone() }); } } else { wet += dt; const s = Math.min(1, wet * 6) * clamp((2.8 - wet) * 2, 0, 1); pool.scale.setScalar(Math.max(.01, s)); if (P.grounded && Math.abs(P.pos.y - to.y) < .6 && Math.hypot(P.pos.x - to.x, P.pos.z - to.z) < 1.5 * s && F.playing()) P.hurt({ damage: 1, from: to.clone(), knock: 5 }); if (wet > 2.8 && !done) { done = true; F.queue.push(e); } } }, dispose() { G.scene.remove(pool); if (mark) G.scene.remove(mark); } };
    return e;
  }
}
