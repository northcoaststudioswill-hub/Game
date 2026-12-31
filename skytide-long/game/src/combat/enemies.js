// The five sea creatures. One shared brain, five different questions for the player. (Knox)
//   snapper: "can you hit first?"      charger: "will you step aside, or go through it?"   spitter: "return to sender"
//   drifter: a stepping stone with a temper                                                 puffer: "now, not later"
import * as THREE from 'three';
import { vec, TELL } from './index.js';

const T = {  // tuning. radius = body, reach = distance at which it commits, tell never under .45 s
  snapper: { radius: .7, hitY: .55, cracks: 1, see: 11, reach: 5.2, tell: .55, attack: .5, recover: .95, speed: 2.6, cool: .5 },
  charger: { radius: .95, hitY: .7, cracks: 2, see: 14, reach: 11, tell: .7, attack: 1.25, recover: .9, speed: 1.7, cool: .9 },
  spitter: { radius: .75, hitY: .8, cracks: 2, see: 17, reach: 16, tell: .65, attack: .2, recover: 1.1, speed: 0, cool: 1.1 },
  drifter: { radius: .85, hitY: 0, cracks: 3, see: 7, reach: 3.4, tell: .75, attack: .45, recover: 1.2, speed: .8, cool: 1.6, float: true, respawn: 4 },
  puffer: { radius: .7, hitY: 0, cracks: 1, see: 11, reach: 3, tell: .6, attack: 1, recover: 1.1, speed: 2.1, cool: .6, float: true },
};
// Reading versus mashing. A closed hit makes the shell CLENCH and bristle: it stays shut for as long as you keep hitting it, it will not open for a wind-up,
// and from the second hit in the same clench the spines cost you a hit. You always get the full bounce, so a chain never breaks: you just pay for not looking.
const CLENCH = .8, EARLY = .17, STUBBORN = 18;
const G0 = 24, clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
const turn = (from, to, max) => { let e = (to - from) % (Math.PI * 2); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; return from + clamp(e, -max, max); };

let sg = null, sm = null;   // needles: the same dark, bone-tipped spines as the spike beds, so the player already knows what they mean
const spineMat = () => sm ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 });
function spineGeo() {
  if (sg) return sg; const p = [], c = [], n = 26, v = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), an = i * 2.399; v.set(Math.cos(an) * r, y, Math.sin(an) * r).normalize(); q.setFromUnitVectors(up, v); const g = new THREE.ConeGeometry(.075, .62, 5).toNonIndexed().translate(0, 1.12, 0).applyQuaternion(q), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const d = Math.hypot(P.getX(k), P.getY(k), P.getZ(k)), t = clamp((d - .8) / .62, 0, 1); p.push(P.getX(k), P.getY(k), P.getZ(k)); c.push(.13 + t * .8, .07 + t * .72, .17 + t * .55); } }
  sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sg.computeVertexNormals(); return sg;
}

export function installEnemies(G, C) {
  for (const type of Object.keys(T)) G.spawners[type] = def => make(type, def).entity;

  function make(type, def) {
    const K = T[type], home = vec(def.pos), model = G.chars.creature(type), object = model.object;
    const pos = object.position, vel = new THREE.Vector3(), aim = new THREE.Vector3(0, 0, 1), aimPt = new THREE.Vector3();
    const leash = def.leash ?? 9, respawn = def.respawn ?? K.respawn ?? 0, maxCracks = Math.max(1, Math.max(def.cracks ?? K.cracks, def.awake ? 2 : 1) - (def.ease || 0));
    const E = { type, maxCracks, state: "idle", time: 0, cracks: 0, dead: false, pos, vel, home, K, hasToken: false };
    let yaw = def.yaw ?? 0, cool = .3, hop = 0, deadT = 0, open = 0, phase = home.x * 1.7 + home.z * .9, hitDone = false, bounceY = 0, bounceV = 0, wander = 0, flung = null, guard = 0, spoiled = false, angry = 0, spine = 0, stubborn = 0, healed = false;
    const target = { pos: new THREE.Vector3(), radius: K.radius, kind: 'enemy', active: true, bounce: 1, owner: E, onRing, onSlam };

    const go = s => { if (E.hasToken && s !== 'attack') { E.hasToken = false; C.tokens = Math.max(0, C.tokens - 1); } E.state = s; E.time = 0; hitDone = false; };
    const isOpen = () => (E.state === 'tell' && !spoiled && E.time > EARLY) || E.state === 'stun';
    const soft = type === 'drifter';   // stepping stones never bristle
    E.isOpen = isOpen; E.tellLeft = () => E.state === 'tell' ? K.tell - E.time : 0;
    E.reset = () => { if (E.dead && !respawn) return; revive(); };
    function revive() { E.dead = false; healed = false; E.cracks = 0; flung = null; pos.copy(home); vel.set(0, 0, 0); yaw = def.yaw ?? 0; object.rotation.set(0, yaw, 0); object.visible = true; target.active = true; cool = .8; guard = 0; angry = 0; go('idle'); place(); }
    function place() { target.pos.copy(pos); target.pos.y += K.hitY; }

    // ---- being hit ----
    function onRing(info = {}) {
      if (E.dead || flung) return { bounce: 1, perfect: false };
      if (isOpen()) { perfect(info); return { bounce: 1.6, perfect: true }; }
      if (crack(info) === 'clenched') { a.copy(G.player.pos).sub(pos).setY(0); if (a.lengthSq() < .04) a.copy(G.player.facing).negate(); a.normalize().multiplyScalar(6.5); return { bounce: 1, perfect: false, launch: new THREE.Vector3(a.x, 16.8, a.z) }; }   // full height, shoved back
      return { bounce: 1, perfect: false };
    }
    function onSlam(info) { if (E.dead || flung) return; if (isOpen()) perfect(info); else crack(info); }
    function crack() {
      model.hit?.(); bounceV -= 5; if (E.state === 'tell') spoiled = true;
      if (!soft && guard > 0 && ++stubborn % STUBBORN) {   // sheer stubbornness gets through now and then: hammering is slow and silly, not a wall
        guard = CLENCH; cool = Math.max(cool, CLENCH + .35); alarm(); angry = ++C.anger; G.hitstop(.02); G.fx.burst('spark', target.pos, { count: 5 }); G.events.emit('enemy:hit', { type, pos: target.pos, perfect: false, clenched: true });
        if (angry >= 2) C.sting(target.pos, type);
        return 'clenched';
      }
      guard = CLENCH; angry = 0; C.anger = 0; alarm(); E.cracks++;
      G.events.emit('enemy:hit', { type, pos: target.pos, perfect: false });
      if (E.cracks >= maxCracks) { C.feel('break', target.pos, { ctl: E, object, type, dir: G.player.vel, by: 'ring' }); die(false); return; }
      C.feel('crack', target.pos, { ctl: E, object, type, left: maxCracks - E.cracks, of: maxCracks });
      // it opens again once you have left it alone
      if (soft) cool = Math.min(cool, .3); else cool = CLENCH + .35; if (E.state === 'idle' || E.state === 'recover' || E.state === 'move') go('notice');
    }
    function perfect(info) {
      G.events.emit('enemy:hit', { type, pos: target.pos, perfect: true });
      healed = false; if (!respawn && G.player.health > 0 && G.player.health < G.player.maxHealth) { healed = true; G.player.heal(1); G.events.emit('player:heal', { health: G.player.health, pos: target.pos.clone() }); }   // the heart comes with the hit, not with the bang
      C.feel('perfect', target.pos, { ctl: E, object, type, dir: info.dir });
      // away from Tolly, along the hit, but bend towards another enemy if one is roughly that way
      a.copy(info.dir && info.dir.lengthSq() > .01 ? info.dir : G.player.facing).setY(0); if (a.lengthSq() < .01) a.set(0, 0, 1); a.normalize();
      let best = null, score = .25;
      for (const o of C.enemies) { if (o === E || o.dead) continue; b.copy(o.target.pos).sub(pos); const L = b.length(); if (L > 18 || L < .5) continue; const s = b.divideScalar(L).dot(a) - L * .015; if (s > score) { score = s; best = o; } }
      flung = { t: 0, prey: best, spin: 14 };
      if (best) vel.copy(best.target.pos).sub(target.pos).normalize().multiplyScalar(24); else vel.copy(a).multiplyScalar(15).setY(12)   /* an arc up before the sea, where one is looking (Cleo) */;
      target.active = false; go('fly');
    }
    function die(byPerfect) {
      if (E.hasToken) { E.hasToken = false; C.tokens = Math.max(0, C.tokens - 1); }
      E.dead = true; E.state = 'dead'; flung = null; object.visible = false; target.active = false; deadT = 0;
      G.events.emit('enemy:die', { type, pos: target.pos.clone(), perfect: byPerfect });
      // reading the wind-up pays: a PERFECT break gives back one hit of health
      if (byPerfect && !healed && !respawn && G.player.health > 0 && G.player.health < G.player.maxHealth) { G.player.heal(1); G.events.emit('player:heal', { health: G.player.health, pos: target.pos.clone() }); }
    }
    // the others nearby clench too, so hopping from shell to shell on one beat is no way round it
    function alarm() { for (const o of C.enemies) if (o !== E && !o.dead && o.pos.distanceToSquared(pos) < 100) o.scare(CLENCH); }
    E.scare = t => { if (soft || !E.awake || E.state === 'tell' || E.state === 'stun' || E.state === 'attack') return; guard = Math.max(guard, t); cool = Math.max(cool, t + .2); };
    E.die = die; E.smash = () => { if (E.dead || flung) return; C.feel('break', target.pos, { ctl: E, object, type, by: 'bowl' }); die(true); };

    // ---- moving ----
    // Walk, but never off an edge or into a wall. Returns what stopped it.
    function walk(vx, vz, dt, hug = 0) {
      const nx = pos.x + vx * dt, nz = pos.z + vz * dt, L = Math.hypot(vx, vz) || 1, look = .35 + hug;
      a.set(pos.x, pos.y + .7, pos.z); b.set(vx / L, 0, vz / L);
      const w = G.physics.raycast(a, b, K.radius + .15 + L * dt); if (w && w.normal.y < .5) return 'wall';
      const g = G.physics.groundAt(nx + vx / L * look, pos.y + 1, nz + vz / L * look, 2.4); if (!g) return 'edge';
      if (g.point.y - pos.y > .8) return 'wall';
      pos.x = nx; pos.z = nz; return null;
    }
    function settle(dt) { const g = G.physics.groundAt(pos.x, pos.y + 1, pos.z, 6); if (!g) { pos.y -= 9 * dt; return; } pos.y += (g.point.y - pos.y) * Math.min(1, dt * 18); }

    function step(dt) {
      if (E.dead) { if (respawn && (deadT += dt) > respawn && C.playerCenter.distanceTo(home) > 1.6) { revive(); G.fx.burst('ring', home, { count: 8 }); } return; }
      if (flung) return fly(dt);
      const P = G.move?.lure?.(pos) || G.player.pos; d.copy(P).sub(pos); const dist = Math.hypot(d.x, d.z), dy = d.y - (K.float ? 0 : 0);
      if (pos.y < Math.max(G.game.level.killY ?? -50, def.awake ? home.y - 6 : -1e9)) return die(false);        // nobody can be locked in by a foe that fell out of the world
      if (dist > 48) return;                                            // asleep far away: costs nothing
      E.time += dt; cool -= dt; guard -= dt; if (guard <= 0) angry = 0; phase += dt;
      const alive = G.game.state === 'playing', homeD = Math.hypot(P.x - home.x, P.z - home.z);
      const sees = alive && dist < (def.awake ? 40 : def.see ?? K.see) && Math.abs(dy) < (type === 'spitter' ? 7 : 4.5) && (homeD < leash + K.reach || def.awake);
      const want = Math.atan2(d.x, d.z);

      if (E.state === 'idle' || E.state === 'move') {
        if (sees) {
          if (E.state === 'idle' && !E.awake) { E.awake = true; go('notice'); }
          else if (dist < K.reach && cool <= 0 && C.tokens < C.maxTokens && guard <= 0 && G.time.t - C.lastTell > .5 && Math.abs(dy) < (type === 'spitter' ? 7 : 3) && !(def.calm)) {
            E.hasToken = true; C.tokens++; E.state = 'tell'; E.time = 0; hitDone = spoiled = false; C.lastTell = G.time.t; G.events.emit('enemy:tell', { type, pos: target.pos, time: K.tell });
          } else roam(want, dist > K.reach * .55 ? K.speed : 0, dt);
        } else { E.awake = false; b.copy(home).sub(pos); const far = Math.hypot(b.x, b.z);
          if (far > .6) roam(Math.atan2(b.x, b.z), K.speed * .7, dt); else { if (E.state !== 'idle') go('idle'); wander -= dt; if (wander < 0) { wander = 2 + (phase * 7 % 3); aimPt.x = yaw + ((phase * 13) % 2 - 1) * 1.4; } yaw = turn(yaw, aimPt.x || yaw, dt * 1.5); } }
      } else if (E.state === 'notice') { yaw = turn(yaw, want, dt * 9); if (E.time > .32) go('move'); }
      else if (E.state === 'tell') {
        // tracks you for most of the wind-up, then commits. The last .14 s are your dodge window.
        if (E.time < K.tell - .14) { yaw = turn(yaw, want, dt * 7); aimPt.copy(P); aim.set(P.x - pos.x, P.y + .7 - (pos.y + K.hitY), P.z - pos.z).normalize(); }
        if (type === 'charger') walk(-Math.sin(yaw) * .8, -Math.cos(yaw) * .8, dt);
        if (E.time >= K.tell) { go('attack'); begin(dist); }
      } else if (E.state === 'attack') attack(dt);
      else if (E.state === 'stun') { if (E.time > 1.7) { cool = K.cool; go('move'); } }
      else if (E.state === 'recover' && E.time > K.recover) { cool = K.cool; go('move'); }

      if (!K.float) { if (!(type === 'snapper' && E.state === 'attack')) settle(dt); }
      else { const base = E.state === 'attack' || E.state === 'tell' ? 0 : Math.sin(phase * 1.4) * .18; pos.y += (homeY(sees) + base - pos.y) * Math.min(1, dt * 2.2); bounceV += (-bounceY * 90 - bounceV * 7) * dt; bounceY += bounceV * dt; pos.y += bounceV * dt * .35; }
      place();
    }
    const homeY = sees => type === 'puffer' && sees ? clamp(G.player.pos.y + .9, home.y - 1.5, home.y + 2) : home.y;
    function roam(want, speed, dt) {
      if (E.state !== 'move') go('move'); yaw = turn(yaw, want, dt * 5); if (!speed) return;
      let k = speed; if (type === 'snapper') { hop = (hop + dt * 1.9) % 1; k = hop < .5 ? speed * 2 : 0; }   // moves in hops, so its rhythm can be read
      const vx = Math.sin(yaw) * k, vz = Math.cos(yaw) * k;
      if (Math.hypot(pos.x + vx * dt - home.x, pos.z + vz * dt - home.z) > leash && !def.awake && Math.hypot(pos.x - home.x, pos.z - home.z) < Math.hypot(pos.x + vx * dt - home.x, pos.z + vz * dt - home.z)) return;
      if (K.float) { pos.x += vx * dt; pos.z += vz * dt; } else walk(vx, vz, dt);
    }

    // ---- attacking ----
    function begin(dist) {
      const s = Math.sin(yaw), c = Math.cos(yaw);
      if (type === 'snapper') { const L = clamp(dist + .4, 2, 5.5); vel.set(s * L / K.attack, K.attack * G0 / 2, c * L / K.attack); }
      else if (type === 'charger') vel.set(s * 11.5, 0, c * 11.5);
      else if (type === 'spitter') { (model.muzzle ? model.muzzle.getWorldPosition(b) : b.copy(pos).addScaledVector(aim, .9).setY(pos.y + K.hitY + .2)); C.shoot(b, aim, { owner: E, speed: 10 }); }
      else if (type === 'drifter') { C.shock(target.pos, { max: 2.6, speed: 7, air: true, color: TELL, from: E }); }
    }
    function attack(dt) {
      if (type === 'snapper') {
        vel.y -= G0 * dt; const r = E.time < .1 || !G.physics.raycast(a.set(pos.x, pos.y + .7, pos.z), b.set(vel.x, 0, vel.z).normalize(), K.radius + .2);
        if (r) { pos.x += vel.x * dt; pos.z += vel.z * dt; } pos.y += vel.y * dt;
        bite(K.radius + .1);
        const g = vel.y < 0 && G.physics.groundAt(pos.x, pos.y + 1, pos.z, 1.05); if (g) { pos.y = g.point.y; G.fx.burst('dust', pos, { count: 8 }); go('recover'); }
        else if (E.time > 2.5) die(false);                             // lunged off a cliff: that is a win for the player
      } else if (type === 'charger') {
        const hit = walk(vel.x, vel.z, dt, .5); bite(K.radius + .05);
        if (hit === 'wall') { model.hit?.(); G.cam?.shake?.(.25, .2); G.fx.burst('slam', pos, { count: 12 }); G.events.emit('enemy:bonk', { type, pos: target.pos }); go('stun'); }
        else if (hit === 'edge' || E.time > K.attack) go('recover');
      } else if (type === 'puffer') { bite(1.35); if (E.time > K.attack) go('recover'); }
      else if (E.time > K.attack) go('recover');
    }
    function bite(r) { if (!hitDone && C.touches(target.pos, r)) { if (C.hurt(target.pos)) hitDone = true; } }

    function fly(dt) {
      flung.t += dt; const prey = flung.prey;
      if (prey && !prey.dead) { a.copy(prey.target.pos).sub(target.pos).normalize().multiplyScalar(24); vel.lerp(a, Math.min(1, dt * 12)); } else vel.y -= 16 * dt;
      a.copy(vel).normalize(); const w = G.physics.raycast(target.pos, a, vel.length() * dt + .3);
      pos.addScaledVector(vel, dt); place(); object.rotation.x += flung.spin * dt; object.rotation.z += flung.spin * .4 * dt;
      if (flung.t > .03) for (const o of C.enemies) if (o !== E && !o.dead && o.state !== 'fly' && o.target.pos.distanceTo(target.pos) < K.radius + o.K.radius + .35) { G.events.emit('enemy:bowl', { pos: target.pos }); o.smash(); C.feel('break', target.pos, { ctl: E, object, type, dir: vel, by: 'throw' }); return die(true); }
      for (const h of C.flingHits || []) if (h(E, target.pos)) { C.feel('break', target.pos, { ctl: E, object, type, dir: vel, by: 'throw' }); return die(true); }
      if (w || flung.t > (prey ? 1.4 : .6)) {   /* without a neighbour to hit he bursts at the top of his arc, like a rocket: seen, and nobody waits */ C.feel('break', target.pos, { ctl: E, object, type, dir: vel, by: 'throw' }); die(true); }
    }

    function frame() {
      if (E.dead) return;
      spine += ((guard > 0 && !soft ? 1 + Math.min(angry, 2) * .22 : 0) - spine) * .35; spines.visible = spine > .04; if (spines.visible) { spines.scale.setScalar(K.radius * (.55 + .55 * spine)); spines.rotation.y = Math.sin(G.time.t * 46) * .05; }
      const s = E.state, k = s === 'tell' ? E.time / K.tell : s === 'attack' ? Math.min(1, E.time / K.attack) : s === 'recover' ? E.time / K.recover : s === 'stun' ? E.time / 1.7 : s === 'notice' ? E.time / .32 : undefined;
      const wantOpen = s === 'tell' ? (spoiled ? 0 : Math.min(1, E.time / .16)) : s === 'stun' ? 1 : type === 'puffer' && s === 'attack' ? 1 : type === 'snapper' && s === 'attack' ? 1 - k * .9 : 0;
      open += (wantOpen - open) * .5;
      if (s !== 'fly') { const one = E.cracks > 0 && maxCracks - E.cracks === 1 && s !== 'attack'; object.rotation.set(0, yaw, one ? .17 + Math.sin(G.time.t * 7 + phase) * .07 : 0); }   // one more will do: he limps, and one sees it from ten metres
      model.set({ anim: s === 'fly' ? 'flung' : s === 'stun' ? 'stagger' : s, t: E.time, k: k ?? 0, open, crack: E.cracks, dir: aim, speed: s === 'move' ? 1 : s === 'attack' ? 1 : 0 });
    }
    const spines = new THREE.Mesh(spineGeo(), spineMat()); spines.visible = false; object.add(spines); spines.position.y = K.hitY;
    E.target = target; E.clenched = () => guard > 0 && !soft; pos.copy(home); object.rotation.y = yaw; place(); C.enemies.add(E); G.targets.add(target);
    if (def.awake) { E.awake = true; go('notice'); cool = 1.2 + (def.order || 0) * .7; }   // grace: look at them first
    const entity = { object, target, ctl: E, step, frame, dispose() { C.enemies.delete(E); if (E.hasToken) C.tokens = Math.max(0, C.tokens - 1); E.dead = true; model.dispose?.(); } };
    return { entity };
  }
}
