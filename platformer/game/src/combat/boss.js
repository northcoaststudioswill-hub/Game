// The Grand Hermit. A crab wearing the cathedral's great bell. (Knox)
// The idea: it is a bell, and you are a clapper. Every attack it makes is a step on the way up to its crown.
//   stomp -> claw stuck in the stone -> ring claw -> ring elbow (gold) -> ring crown (gold) = damage
//   PERFECT the raised claw instead and it reels: elbow and crown light up at once.
// Phase 1: single stomps. Phase 2: adds the sweep and the urchin spit (ring one back into its face to stagger it). Phase 3: both claws, and the cracked bell tolls.
import * as THREE from 'three';
import { vec, TELL } from './index.js';
import { createFinale } from './finale.js';
const GOLD = 0xffe7a0, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp, ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;
const PH = [null, { hits: 2, tell: 1.0, stuck: 2.9, rest: 1.0 }, { hits: 3, tell: .85, stuck: 2.5, rest: .75 }, { hits: 2, tell: .7, stuck: 2.2, rest: .55 }];

export function installBoss(G, C) {
  G.spawners.hermit = def => {
    const base = vec(def.pos), rig = G.chars.hermit ? G.chars.hermit() : standIn(G), object = rig.object; object.position.copy(base);
    const R = def.arena ?? 26, H = def.crown ?? 12.6;
    let yaw = 0, phase = 0, hits = 0, state = 'sleep', t = 0, rest = 1.5, last = '', stagger = 0, crownT = 0, jointT = 0, toll = 5, reel = 0, face = 0, spitN = 0, onTop = 0, dead = false, shake = 0, finale = null;
    const claws = [-1, 1].map(side => { const w = { side, pos: new THREE.Vector3(), from: new THREE.Vector3(), mark: new THREE.Vector3(), mode: 'home', t: 0, open: 0, hit: false, joint: new THREE.Vector3() };
      w.target = { pos: w.pos, radius: 1.5, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: i => onClaw(w, i), onSlam: i => onClaw(w, i) };
      w.jointT = { pos: w.joint, radius: .9, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: () => { crownT = Math.max(crownT, 3.6); C.feel('crack', w.joint); G.events.emit('boss:step', { step: 2 }); return { bounce: 1.25, perfect: false }; } };
      G.targets.add(w.target); G.targets.add(w.jointT); return w; });
    const crown = { pos: new THREE.Vector3(), radius: 1.3, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: onCrown, onSlam: onCrown }; G.targets.add(crown);
    const E = { get state() { return state; }, get phase() { return phase; }, get hits() { return hits; }, claws, crown, base, get crownLit() { return crownT > 0; }, get dead() { return dead; }, get finale() { return finale; }, _do(name) { for (const w of claws) { homeOf(w, w.pos); mode(w, 'home'); w.lit = 0; w.target.active = false; } choose(name); }, _skip(n) { setPhase(n); state = 'idle'; },
      // the spit's owner: rung-back urchins fly to this point
      target: { pos: new THREE.Vector3() }, K: { radius: 2 }, hitByShot() { if (dead) return; staggerNow(3.4); C.feel('perfect', E.target.pos); G.events.emit('boss:hit', { by: 'return' }); }, smash() { E.hitByShot(); } };
    C.boss = E;

    // solid body: a plain drum hidden inside the bell, so what you bump into is what you see
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.6, H - 2.2, 20), new THREE.MeshBasicMaterial({ visible: false })); drum.position.y = (H - 2.2) / 2; drum.userData.surface = 'metal'; const holder = new THREE.Group(); holder.position.copy(base); holder.add(drum); G.scene.add(holder); holder.updateMatrixWorld(true);
    const mover = { object: holder, colliders: [drum], velocity: new THREE.Vector3() }; G.physics.addMover(mover);

    // lights that say "ring me": pale gold orbs, only while they can be rung
    const orbs = [0, 1, 2].map(i => { const g = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(i === 2 ? .8 : .55, 2), new THREE.MeshStandardMaterial({ color: 0xffc860, emissive: GOLD, emissiveIntensity: 1.8 })), halo = new THREE.Mesh(new THREE.TorusGeometry(i === 2 ? 1.5 : 1.1, .09, 6, 32), new THREE.MeshBasicMaterial({ color: GOLD })); g.add(core, halo); g.visible = false; G.scene.add(g); return g; });
    // landing marker for stomps
    const marks = claws.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TELL, transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })), f = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TELL, transparent: true, opacity: .22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.add(f); m.visible = false; m.renderOrder = 2; G.scene.add(m); return m; });

    const local = (x, y, z, v) => v.set(x, y, z).applyAxisAngle(Y, yaw).add(base);
    const homeOf = (w, v) => local(w.side * 7.2, 1.6 + Math.sin(G.time.t * 1.6 + w.side) * .25, 5.4, v);
    const mode = (w, m) => { w.mode = m; w.t = 0; w.hit = false; w.from.copy(w.pos); };
    const reach = v => { b.copy(v).sub(base).setY(0); const L = b.length() || 1; b.multiplyScalar(clamp(L, 8.5, 21) / L); return v.set(base.x + b.x, base.y, base.z + b.z); };
    const setPhase = n => { phase = n; hits = 0; rest = 1.6; toll = 4; G.events.emit('boss:phase', { phase: n }); if (n > 1) G.player.heal(2); if (n === 2) for (const s of [-1, 1]) G.spawn({ type: 'snapper', pos: local(s * 15, 0, 12, new THREE.Vector3()), awake: true, respawn: 0 }); };
    for (const w of claws) homeOf(w, w.pos);

    function onClaw(w, info) {
      if (w.mode === 'tell') {                                        // PERFECT: the climb opens at once
        C.feel('perfect', w.pos); G.events.emit('enemy:hit', { type: 'hermit', pos: w.pos, perfect: true }); marks[claws.indexOf(w)].visible = false;
        w.target.active = false; mode(w, 'reel'); staggerNow(4.6); return { bounce: 1.6, perfect: true };
      }
      C.feel('crack', w.pos); G.events.emit('enemy:hit', { type: 'hermit', pos: w.pos, perfect: false });
      if (w.mode === 'stuck') { w.lit = 3.2; G.events.emit('boss:step', { step: 1 }); }
      return { bounce: 1.15, perfect: false };
    }
    function staggerNow(s) { stagger = s; crownT = s; state = 'stagger'; t = 0; for (const w of claws) { if (w.mode !== 'reel') { w.target.active = false; mode(w, 'reel'); } w.lit = s; } for (const m of marks) m.visible = false; G.events.emit('boss:stagger', { time: s }); }
    function onCrown() {
      if (dead || crownT <= 0) return { bounce: 1, perfect: false };
      hits++; crownT = 0; stagger = 0; reel = 1.9; state = 'reel'; t = 0; shake = 1; for (const w of claws) { w.lit = 0; w.target.active = false; if (w.mode !== 'reel') mode(w, 'reel'); }
      G.hitstop(.16); G.cam?.shake?.(.7, .5); G.cam?.kick?.(10); G.fx.burst('ringPerfect', crown.pos, { count: 40 }); G.fx.ringWave?.(crown.pos, 22, GOLD); G.art.pulse?.(crown.pos, 60, 2);
      G.events.emit('boss:hit', { by: 'crown', phase, hits });
      if (hits >= PH[phase].hits) { if (phase === 3) win(); else reel = 2.6; }
      return { bounce: 1.2, perfect: false };
    }
    function win() { dead = true; state = 'open'; t = 0; for (const w of claws) w.target.active = w.jointT.active = false; for (const m of marks) m.visible = false; for (const e of [...C.enemies]) if (!e.dead) e.smash(); G.events.emit('boss:die', { pos: base }); }

    function choose(force) {
      const far = Math.hypot(G.player.pos.x - base.x, G.player.pos.z - base.z), opts = phase === 1 ? ['stomp'] : phase === 2 ? ['stomp', 'sweep', 'spit'] : ['double', 'sweep', 'spit', 'double'];
      const o = opts.filter(x => x !== last || opts.length === 1); last = typeof force === 'string' ? force : o[Math.floor((G.time.t * 7.31 + far) % o.length)]; state = last; t = 0;
      const w = near(); if (state === 'stomp' || state === 'sweep') { mode(w, 'raise'); w.sweep = state === 'sweep'; } else if (state === 'double') { mode(w, 'raise'); w.sweep = false; } else { spitN = 3; G.events.emit('enemy:tell', { type: 'hermit', pos: E.target.pos, time: .8 }); }
    }
    const near = () => { b.copy(G.player.pos).sub(base).applyAxisAngle(Y, -yaw); return claws[b.x < 0 ? 0 : 1]; };

    function stepClaw(w, dt) {
      const i = claws.indexOf(w), mk = marks[i], K = PH[phase] || PH[1]; w.t += dt; w.lit = Math.max(0, (w.lit || 0) - dt);
      if (w.mode === 'home') { homeOf(w, a); w.pos.lerp(a, 1 - Math.exp(-6 * dt)); w.open += (0 - w.open) * dt * 8; }
      else if (w.mode === 'raise') { aimAt(w, false); w.pos.lerpVectors(w.from, hover(w, a), ease(Math.min(1, w.t / .5))); if (w.t >= .5) { mode(w, 'tell'); w.target.active = true; G.events.emit('enemy:tell', { type: 'hermit', pos: w.pos, time: K.tell }); } }
      else if (w.mode === 'tell') {
        if (w.t < K.tell - .24) aimAt(w, true); w.open = Math.min(1, w.open + dt * 7); w.pos.lerp(hover(w, a), 1 - Math.exp(-10 * dt)); w.pos.y += Math.sin(w.t * 60) * .03;
        if (!w.sweep) { mk.visible = true; mk.position.copy(w.mark).y += .06; mk.scale.setScalar(2.7); mk.children[0].scale.setScalar(clamp(w.t / K.tell, .02, .86)); }
        if (w.t >= K.tell) { w.target.active = false; mode(w, w.sweep ? 'sweep' : 'slam'); if (w.sweep) { b.copy(w.mark).sub(base); w.rad = clamp(Math.hypot(b.x, b.z), 9, 19); w.ang = Math.atan2(b.x, b.z); } }
      } else if (w.mode === 'slam') {
        const k = Math.min(1, w.t / .13); w.pos.lerpVectors(w.from, a.copy(w.mark).setY(base.y + 1.1), k * k); w.open = 1 - k;
        if (k === 1) { mk.visible = false; mode(w, 'stuck'); w.target.active = true; C.feel('slam', a.copy(w.mark)); G.events.emit('boss:stomp', { pos: w.mark }); G.audio.sfx?.('boss_step', { pos: w.mark, gain: 1 }); G.art.pulse?.(w.mark, 16, .8);
          if (C.playerCenter.distanceTo(w.pos) < 3) C.hurt(w.mark, { knock: 11 }); C.shock(w.mark, { max: phase === 3 ? 20 : 16, speed: 10.5, height: 1 }); if (state === 'double' && !w.second) { const o = claws[1 - i]; o.second = true; o.sweep = false; mode(o, 'raise'); } }
      } else if (w.mode === 'stuck') { w.pos.y = base.y + 1.1 + Math.sin(w.t * 34) * .05 * clamp((w.t - K.stuck + .8) * 2, 0, 1); if (w.t > K.stuck && !(w.lit > 0)) { w.target.active = false; w.second = false; mode(w, 'home'); } }
      else if (w.mode === 'sweep') {
        const k = Math.min(1, w.t / 1.6), s = -w.side, e = k * .55 + k * k * (3 - 2 * k) * .45, an = w.ang - s * 1.25 + s * 2.5 * e; w.pos.lerp(a.set(base.x + Math.sin(an) * w.rad, base.y + 1.2, base.z + Math.cos(an) * w.rad), Math.min(1, w.t * 7)); w.open = 1 - k;
        if (!w.hit && w.t > .1 && G.player.pos.y - base.y < 1.7 && Math.hypot(w.pos.x - G.player.pos.x, w.pos.z - G.player.pos.z) < 2.1 && C.hurt(w.pos, { knock: 12 })) w.hit = true;
        if (k === 1) { mode(w, 'stuck'); w.target.active = true; G.cam?.shake?.(.3, .2); }
      } else if (w.mode === 'reel') { local(w.side * 8.2, .9, 6.4, a); w.pos.lerp(a, 1 - Math.exp(-7 * dt)); w.open += (.25 - w.open) * dt * 5; if (state !== 'stagger' && state !== 'reel' && !dead) { w.second = false; mode(w, 'home'); } }
      // the elbow: up and outward between shoulder and claw. Lit while the claw is pinned and you have rung it, or during a stagger.
      local(w.side * 4.6, 5.2, 3, a); w.joint.lerpVectors(a, w.pos, .42).y = base.y + 6.2; w.joint.addScaledVector(c.copy(w.joint).sub(base).setY(0).normalize(), .8);
      w.jointT.active = !dead && w.lit > 0;
    }
    function aimAt(w) { w.mark.copy(G.player.pos).addScaledVector(G.player.vel, .12); reach(w.mark); }
    function hover(w, v) { if (w.sweep) { const an = Math.atan2(w.mark.x - base.x, w.mark.z - base.z) + w.side * 1.25; return v.set(base.x + Math.sin(an) * 11, base.y + 3, base.z + Math.cos(an) * 11); } v.copy(w.mark).sub(base).multiplyScalar(.62).add(base).y = base.y + 5.4; return v; }

    function step(dt) {
      t += dt; const P = G.player.pos, live = G.game.state === 'playing', d = Math.hypot(P.x - base.x, P.z - base.z);
      if (state === 'sleep') { if (live && d < R - 3) { state = 'wake'; t = 0; G.events.emit('boss:start', {}); G.audio.sfx?.('boss_roar', { pos: base }); G.cam?.shake?.(.5, .9); } }
      else if (state === 'wake') { if (t > 1.8) { setPhase(1); state = 'idle'; t = 0; } }
      else if (state === 'open') { if (t > .35 && !finale) finale = createFinale(G, base, () => [object, ...(rig.parts || [])], H); finale?.step(dt); }
      if (phase && !dead) {
        crownT = Math.max(0, crownT - dt);
        if (state !== 'stagger' && state !== 'reel') { const want = Math.atan2(P.x - base.x, P.z - base.z); let e = (want - yaw) % (Math.PI * 2); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; const pinned = claws.some(w => w.mode === 'stuck' || w.mode === 'slam' || w.mode === 'sweep'); yaw += clamp(e, -1, 1) * dt * (pinned ? .12 : 1.5); }
        if (state === 'idle') { if (live && (rest -= dt) <= 0) choose(); }
        else if (state === 'stagger') { if (t > stagger) { state = 'idle'; rest = .8; } }
        else if (state === 'reel') { if (t > .75 && t - dt <= .75) { C.shock(a.copy(base), { max: 22, speed: 10, height: 1 }); G.audio.sfx?.('boss_roar', { pos: base }); G.cam?.shake?.(.4, .5); } if (t > reel) { if (hits >= PH[phase].hits) setPhase(phase + 1); state = 'idle'; } }
        else if (state === 'spit') { face = Math.min(1, face + dt * 5); if (t > .8 && spitN && t > .8 + (3 - spitN) * .42) { spitN--; a.copy(P).setY(P.y + .7).addScaledVector(G.player.vel, .25); b.copy(a).sub(E.target.pos).normalize(); C.shoot(c.copy(E.target.pos).addScaledVector(b, 1.5), b, { owner: E, speed: 13 }); G.audio.sfx?.('spit', { pos: E.target.pos }); } if (t > 2.6) { state = 'idle'; rest = PH[phase].rest; } }
        else if ((state === 'stomp' || state === 'sweep' || state === 'double') && t > 1 && claws.every(w => w.mode === 'home')) { state = 'idle'; rest = PH[phase].rest; }
        
        if (phase === 3 && (toll -= dt) <= 0) { toll = 6.5; if (state !== 'stagger' && state !== 'reel') { C.shock(a.copy(base), { max: 24, speed: 9, height: .9 }); shake = .6; G.fx.ringWave?.(crown.pos, 14, TELL); } }
        // it will not carry you around on its head: linger on top while the crown is dark and it bucks you off
        if (P.y > base.y + H - 3.5 && d < 4.5 && G.player.grounded) { if ((onTop += dt) > (crownT > 0 ? 3 : .8)) { onTop = 0; shake = 1; b.copy(P).sub(base).setY(0); if (b.lengthSq() < .1) b.set(Math.sin(yaw), 0, Math.cos(yaw)); G.player.launch(b.normalize().multiplyScalar(13).setY(11), {}); } } else onTop = 0;
      }
      if (state !== 'spit') face = Math.max(0, face - dt * 4);
      for (const w of claws) { stepClaw(w, dt); if (dead) w.open = Math.max(0, w.open - dt * 6); }
      crown.pos.copy(base).y += H; crown.active = crownT > 0 && !dead; local(0, 2.6, 6.1, E.target.pos);
    }
    function reset() { if (dead || state === 'sleep') return; const p = Math.max(1, phase); for (const w of claws) { mode(w, 'home'); w.lit = 0; w.second = false; w.target.active = false; } for (const m of marks) m.visible = false; crownT = stagger = 0; phase = p; hits = 0; state = 'idle'; rest = 2; G.events.emit('boss:reset', { phase }); }  // you keep the phase you reached
    const off = G.events.on('player:respawn', reset);

    function frame(dt, real) {
      finale?.frame(dt, real);
      shake = Math.max(0, shake - dt * 1.3); object.rotation.y = yaw; const sag = state === 'stagger' ? .22 * Math.min(1, t * 4) : 0;
      object.rotation.z = Math.sin(G.time.t * 26) * .05 * shake; object.rotation.x = sag * .5 + Math.sin(G.time.t * 21) * .04 * shake;
      const anim = state === 'open' ? 'stagger' : state === 'idle' ? 'idle' : state;
      rig.set({ anim, t, k: 0, open: face, crack: phase ? (phase - 1) + hits / PH[phase].hits * .9 : 0, look: G.player.pos, clawL: { pos: claws[0].pos, open: claws[0].open }, clawR: { pos: claws[1].pos, open: claws[1].open } });
      [claws[0].jointT, claws[1].jointT, crown].forEach((tg, i) => { const o = orbs[i]; o.visible = tg.active; if (tg.active) { o.position.copy(tg.pos); o.children[1].lookAt(G.camera.position); o.scale.setScalar(1 + Math.sin(G.time.t * 9) * .08); } });
    }
    return { object, ctl: E, step, frame, dispose() { off(); finale?.dispose(); G.physics.removeMover(mover); G.scene.remove(holder, ...orbs, ...marks); rig.dispose?.(); C.boss = null; for (const w of claws) { G.targets.remove(w.target); G.targets.remove(w.jointT); } G.targets.remove(crown); } };
  };
}

// Grey-box body used until Pip's hermit exists. Same API as his.
function standIn(G) {
  const object = new THREE.Group(), pts = [[0, 12.4], [1.6, 12.2], [2.9, 11.2], [3.5, 9], [3.9, 6], [4.8, 3.8], [6, 2.6], [6.1, 2.2]].map(p => new THREE.Vector2(...p)).reverse();
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), new THREE.MeshStandardMaterial({ color: 0x8f7a3a, metalness: .7, roughness: .4, side: THREE.DoubleSide })); object.add(bell);
  const skin = new THREE.MeshStandardMaterial({ color: 0x6a3d5e, roughness: .6 }), body = new THREE.Mesh(new THREE.SphereGeometry(4.6, 20, 12), skin); body.scale.set(1.1, .55, 1.1); body.position.y = 2; object.add(body);
  const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffe7a0, emissiveIntensity: .8 })); e.position.set(s * 1.4, 4, 5.2); object.add(e); return e; });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0x2a1022, emissive: TELL, emissiveIntensity: 0 })); mouth.position.set(0, 2.3, 5); object.add(mouth);
  const arms = [-1, 1].map(side => { const claw = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xa8524a, roughness: .5 }), inner = new THREE.MeshStandardMaterial({ color: 0x5a1c40, emissive: TELL, emissiveIntensity: 0 });
    const lower = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), m), upper = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3, 10).rotateX(Math.PI / 2).translate(0, 0, 1.4), m), heart = new THREE.Mesh(new THREE.SphereGeometry(.95, 12, 8), inner); lower.scale.set(1, .7, 1.4); heart.position.set(0, .7, .7); claw.add(lower, upper, heart); G.scene.add(claw);
    const segs = [0, 1].map(() => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 1, 10).rotateX(Math.PI / 2), skin); G.scene.add(s); return s; }); claw.traverse(o => { o.castShadow = true; }); return { side, claw, upper, inner, segs }; });
  object.traverse(o => { o.castShadow = true; });
  const sh = new THREE.Vector3(), el = new THREE.Vector3();
  return { object, parts: arms.flatMap(x => [x.claw, ...x.segs]), dispose() { for (const x of arms) G.scene.remove(x.claw, ...x.segs); }, set(o) {
    mouth.material.emissiveIntensity = o.open * 2; mouth.scale.setScalar(1 + o.open * .5); object.updateMatrixWorld(true);
    arms.forEach((x, i) => { const s = i ? o.clawR : o.clawL; x.claw.position.copy(s.pos); x.claw.rotation.y = object.rotation.y; x.upper.rotation.x = -s.open * 1.1; x.inner.emissiveIntensity = s.open * 2.4;
      sh.set(x.side * 4.6, 5.2, 3).applyMatrix4(object.matrixWorld); el.copy(sh).lerp(s.pos, .42).y = object.position.y + 6.2;
      [[sh, el], [el, s.pos]].forEach(([p, q], k) => { const m = x.segs[k]; m.position.copy(p).lerp(q, .5); m.scale.z = p.distanceTo(q); m.lookAt(q); }); });
  } };
}
