// The Grand Hermit. A crab wearing the cathedral's great bell. (Knox)
// It is a bell and you are a clapper, so every attack is a step up to its crown. Three phases, three different questions:
//   1 THE CLIMB  Stomps. Ring the stuck claw, then the elbow, then the crown. Or stand on the claw and ride it up. PERFECT on the raised claw opens everything.
//   2 THE BAIT   It pulls its arms in and charges, bell first. Put a pillar between you. The pillar falls against the bell and becomes your ramp.
//   3 THE TIDE   The pillars are stumps, the square floods, the cracked bell tolls. Its own claws are the only way up.
import * as THREE from 'three';
import { vec, TELL } from './index.js';
import { createFinale } from './finale.js';
import { createHat } from './hat.js';
import { launchSpeed } from '../player/metrics.js';
const GOLD = 0xffe7a0, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp, ease = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3;
const PH = [null, { hits: 2, tell: 1.0, stuck: 2.9, rest: 1.0 }, { hits: 3, tell: 1.2, stuck: 2.5, rest: .9 }, { hits: 2, tell: .95, stuck: 3.4, rest: .8 }];

export function installBoss(G, C) {
  G.spawners.hermit = def => {
    // every fall in the same phase makes him a little slower, up to four times: longer wind-up, longer stuck, longer breath. What you have hit stays hit.
    const PQ = PH.map(x => x && { ...x }); let falls = 0, tries = 0, stay = 9, dryT = 0; /* the FIRST fall of the fight is your own, as at 05:07: help begins with the second, or at once for whoever fell without having cracked him in this phase (Knox, measured) */ let all = 0; const helps = () => all > 1 ? Math.min(4, falls) : 0, tire = p => { const k = helps(); PQ[p].tell = PH[p].tell * (1 + .14 * k); PQ[p].stuck = PH[p].stuck + .7 * k; PQ[p].rest = PH[p].rest + .4 * k; };
    const base = vec(def.pos), origin = base.clone(), rig = G.chars.hermit ? G.chars.hermit() : standIn(G), object = rig.object; object.position.copy(base);
    const R = def.arena ?? 26, H = def.crown ?? 12.6;
    let yaw = 0, phase = 0, hits = 0, state = 'sleep', t = 0, rest = 1.5, last = '', stagger = 0, crownT = 0, jointT = 0, toll = 5, reel = 0, face = 0, spitN = 0, onTop = 0, dead = false, shake = 0, finale = null, fling = 0, arms = 1, v = 0, sea = -3, rideT = 0, post = null, misses = 0, washCool = 0, tide = 0; const dirC = new THREE.Vector3(0, 0, 1);
    const claws = [-1, 1].map(side => { const w = { side, pos: new THREE.Vector3(), from: new THREE.Vector3(), mark: new THREE.Vector3(), mode: 'home', t: 0, open: 0, hit: false, joint: new THREE.Vector3() };
      w.target = { pos: w.pos, radius: 1.5, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: i => onClaw(w, i), onSlam: i => onClaw(w, i) };
      w.jointT = { pos: w.joint, radius: .9, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: () => { crownT = Math.max(crownT, 3.6 + .9 * helps()); fling = helps() ? .03 : 0; C.feel('crack', w.joint); G.events.emit('boss:step', { step: 2 }); return { bounce: 1.25, perfect: false }; } };
      G.targets.add(w.target); G.targets.add(w.jointT); return w; });
    const crown = { pos: new THREE.Vector3(), radius: 1.3, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: onCrown, onSlam: onCrown }; G.targets.add(crown);
    const E = { get yaw() { return yaw; }, get state() { return state; }, get phase() { return phase; }, get hits() { return hits; }, claws, crown, base, get crownLit() { return crownT > 0; }, get dead() { return dead; }, get finale() { return finale; }, get sea() { return sea; }, get arms() { return arms; }, dirC, get post() { return post; }, get posts() { return posts; }, _do(name) { for (const w of claws) { homeOf(w, w.pos); mode(w, 'home'); w.lit = 0; w.target.active = false; } choose(name); }, _skip(n) { for (let p = Math.max(1, phase + 1); p <= n; p++) setPhase(p); state = 'idle'; },
      // the spit's owner: rung-back urchins fly to this point
      target: { pos: new THREE.Vector3() }, K: { radius: 2 }, hitByShot() { if (dead) return; staggerNow(3.4); C.feel('perfect', E.target.pos); G.events.emit('boss:hit', { by: 'return' }); }, smash() { E.hitByShot(); } };
    // the second question speaks the language of the first: the pillar that leans on him has a light on it, half way up. Ring it, and it throws you at his crown like the elbow did
    const mid = { pos: new THREE.Vector3(), radius: 1.15, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing: () => { fling = .03; C.feel('crack', mid.pos); G.events.emit('boss:step', { step: 2 }); return { bounce: 1.25, perfect: false }; } }; G.targets.add(mid); E.mid = mid;
    C.boss = E;

    // solid body: a plain drum hidden inside the bell, so what you bump into is what you see
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.6, H - 2.2, 20), new THREE.MeshBasicMaterial({ visible: false })); drum.position.y = (H - 2.2) / 2; drum.userData.surface = 'metal'; const holder = new THREE.Group(); holder.position.copy(base); holder.add(drum); G.scene.add(holder); holder.updateMatrixWorld(true);
    const mover = { object: holder, colliders: [drum], velocity: new THREE.Vector3() }; G.physics.addMover(mover);

    // claws you can stand on: solid only while they are stuck in the ground or carrying you
    for (const w of claws) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.5, 1.5, 14).translate(0, .2, 0), new THREE.MeshBasicMaterial({ visible: false })); m.userData.surface = 'stone'; m.userData.camIgnore = true; g.add(m); G.scene.add(g); w.body = g; w.mover = G.physics.addMover({ object: g, colliders: [m], velocity: new THREE.Vector3(), enabled: false }); }
    // the maw: its face during a charge wind-up. Ring it for a PERFECT.
    const maw = { pos: E.target.pos, radius: 1.7, kind: 'boss', active: false, bounce: 1, owner: 'hermit', onRing() { C.feel('perfect', E.target.pos); G.events.emit('enemy:hit', { type: 'hermit', pos: E.target.pos, perfect: true }); staggerNow(4.8); return { bounce: 1.6, perfect: true }; }, onSlam() { } }; G.targets.add(maw);
    // eight pillars on a ring. Each is a shaft that can fall and a footing that stays.
    const worn = (w, h, d, seed) => { const g = new THREE.BoxGeometry(w, h, d, 2, Math.round(h / 1.3), 2).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .05 * Math.sin(y * 2.3 + seed) + .035 * Math.sin(y * 5.1 + seed * 3 + x); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
    const posts = Array.from({ length: 8 }, (_, i) => { const an = (i + .5) / 8 * Math.PI * 2, p = new THREE.Vector3(origin.x + Math.sin(an) * 15, origin.y, origin.z + Math.cos(an) * 15), foot = new THREE.Group(), shaft = new THREE.Group();
      // the pillars let the lens through and open round Tolly, feet as well as shafts: every time a foot stood behind him the lens climbed over his head and the picture whirled (Cleo, Juno)
      const fm = new THREE.Mesh(worn(3.8, 2.7, 3.8, i), G.art.material('stone', { through: 1 })), sm = new THREE.Mesh(worn(2.3, 13, 2.3, i + 5), G.art.material('stone', { through: 1 })), cap = new THREE.Mesh(new THREE.BoxGeometry(3, .7, 3).translate(0, 13, 0), G.art.material('stone_trim', { through: 1 })), rim = new THREE.Mesh(new THREE.BoxGeometry(4.1, .5, 4.1).translate(0, 2.55, 0), G.art.material('stone_trim', { through: 1 }));
      for (const m of [fm, sm, cap, rim]) { m.castShadow = m.receiveShadow = true; m.userData.surface = 'stone'; m.userData.camIgnore = true; } foot.add(fm, rim); shaft.add(sm, cap); foot.position.copy(p); shaft.position.copy(p); foot.rotation.y = shaft.rotation.y = an; G.scene.add(foot, shaft); foot.updateMatrixWorld(true); shaft.updateMatrixWorld(true);
      return { i, pos: p, an, foot, shaft, up: true, fall: 0, q0: shaft.quaternion.clone(), axis: new THREE.Vector3(), lean: 0, y: 0, fm: G.physics.addMover({ object: foot, colliders: [fm, rim], velocity: new THREE.Vector3() }), sm: G.physics.addMover({ object: shaft, colliders: [sm, cap], velocity: new THREE.Vector3() }) }; });
    const shatter = p => { if (!p.up) return; p.up = false; p.sm.enabled = false; p.shaft.visible = false; for (let k = 1; k < 5; k++) G.fx.burst('shell', a.set(0, k * 2.6, 0).applyQuaternion(p.shaft.quaternion).add(p.pos).clone(), { color: 0x8a86b8, scale: 1.6 }); G.audio.sfx?.('crumble', { pos: p.pos }); };
    const raise = p => { p.up = true; p.fall = 0; p.lean = 0; p.shaft.quaternion.copy(p.q0); p.shaft.visible = true; p.sm.enabled = true; };
    // the lane of a charge
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(TELL) }, k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 c; uniform float k, t; varying vec2 u; void main(){ float y = 1. - u.y, e = smoothstep(.0, .06, u.x) * smoothstep(1., .94, u.x), edge = 1. - smoothstep(.0, .07, min(u.x, 1. - u.x)), ch = smoothstep(.2, .3, abs(fract(y * 7. - t * 2.2 - abs(u.x - .5) * .9) - .5)); float a = max(edge * .95, ch * .5 * e) + .16; gl_FragColor = vec4(c, a * step(y, k) * (1. - y * .6)); }' })); lane.visible = false; lane.renderOrder = 2; lane.frustumCulled = false; G.scene.add(lane);
    // gold on the pillar that is about to be hit: "yes, there"
    const good = new THREE.Mesh(new THREE.TorusGeometry(2.5, .16, 8, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: GOLD })); good.scale.set(1.12, 1.4, 1.12); good.visible = false; G.scene.add(good);

    // lights that say "ring me": pale gold orbs, only while they can be rung
    const orbs = [0, 1, 2, 3].map(i => { const g = new THREE.Group(), core = new THREE.Mesh(new THREE.IcosahedronGeometry(i === 2 ? .8 : .55, 2), new THREE.MeshStandardMaterial({ color: 0xffc860, emissive: GOLD, emissiveIntensity: 1.8 })), halo = new THREE.Mesh(new THREE.TorusGeometry(i === 2 ? 1.5 : 1.1, .09, 6, 32), new THREE.MeshBasicMaterial({ color: GOLD })); g.add(core, halo); g.visible = false; G.scene.add(g); return g; });
    // landing marker for stomps
    const marks = claws.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TELL, transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })), f = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TELL, transparent: true, opacity: .22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.add(f); m.visible = false; m.renderOrder = 2; G.scene.add(m); return m; });

    const local = (x, y, z, v) => v.set(x, y, z).applyAxisAngle(Y, yaw).add(base);
    const homeOf = (w, v) => local(w.side * 7.2, 1.6 + Math.sin(G.time.t * 1.6 + w.side) * .25, 5.4, v);
    const mode = (w, m) => { w.mode = m; w.t = 0; w.hit = false; w.from.copy(w.pos); };
    const reach = v => { b.copy(v).sub(base).setY(0); const L = b.length() || 1; b.multiplyScalar(clamp(L, 8.5, 21) / L); return v.set(base.x + b.x, base.y, base.z + b.z); };
    const setPhase = n => { phase = n; hits = 0; falls = 0; tries = 0; rest = 1.6; toll = 4; G.events.emit('boss:phase', { phase: n }); if (n > 1) G.player.heal(2); post = null; misses = 0;
      if (n === 2) { G.game.setCheckpoint(local(0, .2, 0, a).set(origin.x, origin.y + .2, origin.z + 25), Math.PI); for (const w of claws) { w.target.active = false; w.lit = 0; mode(w, 'home'); } }
      if (n === 3) { tide = 0; posts.forEach(shatter); G.events.emit('flood', { level: 'hermit', pos: base }); const p = posts.reduce((m, q) => q.pos.distanceTo(G.player.pos) < m.pos.distanceTo(G.player.pos) ? q : m); G.game.setCheckpoint(p.pos.clone().setY(p.pos.y + 2.85), Math.atan2(-p.pos.x, -p.pos.z)); G.player.heal(4); } };
    for (const w of claws) homeOf(w, w.pos);

    function onClaw(w, info) {
      if (w.mode === 'tell') {                                        // PERFECT: the climb opens at once
        C.feel('perfect', w.pos); G.events.emit('enemy:hit', { type: 'hermit', pos: w.pos, perfect: true }); marks[claws.indexOf(w)].visible = false;
        w.target.active = false; mode(w, 'reel'); staggerNow(4.6); return { bounce: 1.6, perfect: true };
      }
      C.feel('crack', w.pos); G.events.emit('enemy:hit', { type: 'hermit', pos: w.pos, perfect: false });
      if (w.mode === 'stuck' && ++w.rings >= 3) {                      // hammering the claw instead of climbing: it tears loose and swats
        C.sting(w.pos, 'hermit'); C.shock(a.copy(w.pos).setY(w.floor), { max: 9, speed: 12, height: 1.2 }); w.target.active = false; w.lit = 0; w.second = false; mode(w, 'home'); return { bounce: 1.15, perfect: false };
      }
      if (w.mode === 'stuck') { w.lit = 3.2 + .8 * helps(); G.events.emit('boss:step', { step: 1 }); }
      return { bounce: 1.15, perfect: false };
    }
    function staggerNow(s) { stagger = s; crownT = s; state = 'stagger'; t = 0; for (const w of claws) { if (w.mode !== 'reel') { w.target.active = false; mode(w, 'reel'); } w.lit = s; } for (const m of marks) m.visible = false; G.events.emit('boss:stagger', { time: s }); }
    function onCrown() {
      if (dead || crownT <= 0) return { bounce: 1, perfect: false };
      const rode = rideT > 0; rideT = 0; hits = Math.min(PQ[phase].hits, hits + (rode ? 2 : 1)); if (post) { shatter(post); post = null; } crownT = 0; stagger = 0; reel = 1.9; state = 'reel'; t = 0; shake = 1; for (const w of claws) { w.lit = 0; w.target.active = false; if (w.mode !== 'reel') mode(w, 'reel'); }
      G.hitstop(.16); G.cam?.shake?.(.7, .5); G.cam?.kick?.(10); G.fx.burst('ringPerfect', crown.pos, { count: 40 }); G.fx.ringWave?.(crown.pos, 22, GOLD); G.art.pulse?.(crown.pos, 60, 2);
      G.events.emit('boss:hit', { by: 'crown', phase, hits, rode });
      if (hits >= PQ[phase].hits) { if (phase === 3) win(); else reel = 2.6; }
      return { bounce: 1.2, perfect: false };
    }
    function win() { dead = true; state = 'open'; t = 0; for (const w of claws) w.target.active = w.jointT.active = false; for (const m of marks) m.visible = false; for (const e of [...C.enemies]) if (!e.dead) e.smash(); G.events.emit('boss:die', { pos: base }); }

    function choose(force) {
      const far = Math.hypot(G.player.pos.x - base.x, G.player.pos.z - base.z), opts = phase === 1 ? (hits ? ['stomp', 'sweep', 'stomp'] : ['stomp']) : phase === 2 ? ['cTell'] : ['double', 'spit'];
      const o = opts.filter(x => x !== last || opts.length === 1); last = typeof force === 'string' ? force : o[Math.floor((G.time.t * 7.31 + far) % o.length)]; state = last; t = 0;
      const w = near(); if (state === 'stomp' || state === 'sweep') { mode(w, 'raise'); w.sweep = state === 'sweep'; } else if (state === 'double') { mode(w, 'raise'); w.sweep = false; } else if (state === 'cTell') { maw.active = true; G.audio.sfx?.('whale', { pos: base, gain: 1.4, rate: 1.5 }); G.events.emit('enemy:tell', { type: 'hermit', pos: E.target.pos, time: PQ[2].tell }); } else { spitN = 3; G.events.emit('enemy:tell', { type: 'hermit', pos: E.target.pos, time: .8 }); }
    }
    const near = () => { b.copy(G.player.pos).sub(base).applyAxisAngle(Y, -yaw); return claws[b.x < 0 ? 0 : 1]; };

    function stepClaw(w, dt) {
      const ridden = G.player.grounded && G.player.groundMover === w.mover; w.stood = ridden ? (w.stood || 0) + dt : 0;
      const i = claws.indexOf(w), mk = marks[i], K = PQ[phase] || PQ[1]; w.t += dt; w.lit = Math.max(0, (w.lit || 0) - dt);
      if ((w.mode === 'raise' || w.mode === 'tell') && claws[1 - i].mode === 'ride') { mk.visible = false; w.target.active = false; w.second = false; mode(w, 'home'); }   // it will not swat its own claw
      if (w.mode === 'home') { homeOf(w, a); if (state === 'cTell') local(w.side * 8.4, 8.4 + Math.sin(t * 9 + w.side) * .5, 3.5, a);   // both claws thrown wide and high: a wind-up no single pillar can hide
        w.pos.lerp(a, 1 - Math.exp(-6 * dt)); w.open += ((state === 'cTell' ? 1 : 0) - w.open) * dt * 8; }
      else if (w.mode === 'raise') { aimAt(w, false); w.pos.lerpVectors(w.from, hover(w, a), ease(Math.min(1, w.t / .5))); if (w.t >= .5) { mode(w, 'tell'); w.target.active = true; G.events.emit('enemy:tell', { type: 'hermit', pos: w.pos, time: K.tell }); } }
      else if (w.mode === 'tell') {
        if (w.t < K.tell - .24) aimAt(w, true); w.open = Math.min(1, w.open + dt * 7); w.pos.lerp(hover(w, a), 1 - Math.exp(-10 * dt)); w.pos.y += Math.sin(w.t * 60) * .03;
        if (!w.sweep) { mk.visible = true; mk.position.copy(w.mark).y += .06; mk.scale.setScalar(2.7); mk.children[0].scale.setScalar(clamp(w.t / K.tell, .02, .86)); }
        if (w.t >= K.tell) { w.target.active = false; mode(w, w.sweep ? 'sweep' : 'slam'); if (w.sweep) { b.copy(w.mark).sub(base); w.rad = clamp(Math.hypot(b.x, b.z), 9, 19); w.ang = Math.atan2(b.x, b.z); } }
      } else if (w.mode === 'slam') {
        const k = Math.min(1, w.t / .13); w.pos.lerpVectors(w.from, a.copy(w.mark).setY(w.mark.y + 1.1), k * k); w.open = 1 - k;
        if (k === 1) { mk.visible = false; mode(w, 'stuck'); w.rings = 0; w.floor = w.mark.y; w.target.active = true; C.feel('slam', a.copy(w.mark)); G.events.emit('boss:stomp', { pos: w.mark }); G.art.pulse?.(w.mark, 16, .8);
          if (C.playerCenter.distanceTo(w.pos) < 3) C.hurt(w.mark, { knock: 11 }); if (phase !== 3) C.shock(w.mark, { max: 16, speed: 10.5, height: 1 }); if (state === 'double' && !w.second) { const o = claws[1 - i]; o.second = true; o.sweep = false; mode(o, 'raise'); } }
      } else if (w.mode === 'stuck') { w.pos.y = w.floor + 1.1 + Math.sin(w.t * 34) * .05 * clamp((w.t - K.stuck + .8) * 2, 0, 1); if (w.stood > .45) { mode(w, 'ride'); w.target.active = false; w.lit = 0; G.events.emit('boss:ride', { pos: w.pos }); G.audio.sfx?.('boss_roar', { pos: w.pos, gain: .5 }); } else if (w.t > K.stuck && !(w.lit > 0) && !w.stood) { w.target.active = false; w.second = false; mode(w, 'home'); } }
      else if (w.mode === 'sweep') {
        const k = Math.min(1, w.t / 1.6), s = -w.side, e = k * .55 + k * k * (3 - 2 * k) * .45, an = w.ang - s * 1.25 + s * 2.5 * e; w.pos.lerp(a.set(base.x + Math.sin(an) * w.rad, base.y + 1.2, base.z + Math.cos(an) * w.rad), Math.min(1, w.t * 7)); w.open = 1 - k;
        if (!w.hit && w.t > .1 && G.player.pos.y - base.y < 1.7 && Math.hypot(w.pos.x - G.player.pos.x, w.pos.z - G.player.pos.z) < 2.1 && C.hurt(w.pos, { knock: 12 })) w.hit = true;
        if (k === 1) { mode(w, 'stuck'); w.rings = 0; w.floor = base.y + .1; w.target.active = true; G.cam?.shake?.(.3, .2); }
      } else if (w.mode === 'ride') {                                // it tries to shake you off and carries you to its own crown instead
        const k = Math.min(1, w.t / 1.5); local(w.side * 5.2, 10, 5, a); w.pos.lerpVectors(w.from, a, ease(k)); w.pos.y += Math.sin(w.t * 38) * .04 * clamp((w.t - 2.9) * 2, 0, 1.6); if (k > .55) crownT = Math.max(crownT, .5); if (w.stood || w.t < 1.5) rideT = 1.6;
        if (w.t > 4.2 || (k === 1 && !w.stood && rideT <= 0)) { w.second = false; mode(w, 'home'); }
      } else if (w.mode === 'reel') { local(w.side * 8.2, .9, 6.4, a); w.pos.lerp(a, 1 - Math.exp(-7 * dt)); w.open += (.25 - w.open) * dt * 5; if (state !== 'stagger' && state !== 'reel' && !dead) { w.second = false; mode(w, 'home'); } }
      // the elbow: up and outward between shoulder and claw. Lit while the claw is pinned and you have rung it, or during a stagger.
      w.body.position.copy(w.pos); w.body.rotation.y = yaw; w.mover.enabled = w.mode === 'stuck' || w.mode === 'ride' || (w.mode === 'reel' && state === 'stagger' && arms > .5);
      local(w.side * 4.6, 5.2, 3, a); w.joint.lerpVectors(a, w.pos, .42).y = base.y + 6.2; w.joint.addScaledVector(c.copy(w.joint).sub(base).setY(0).normalize(), .8);
      w.jointT.active = !dead && w.lit > 0 && phase !== 2;
    }
    function aimAt(w) {
      w.mark.copy(G.player.pos).addScaledVector(G.player.vel, .12);
      if (phase === 3) { const p = posts.reduce((m, q) => q.pos.distanceToSquared(w.mark) < m.pos.distanceToSquared(w.mark) ? q : m); w.mark.copy(p.pos).y += 2.8; w.floor = w.mark.y; return; }   // over the tide it can only strike the footings
      reach(w.mark);
    }
    function hover(w, v) { if (w.sweep) { const an = Math.atan2(w.mark.x - base.x, w.mark.z - base.z) + w.side * 1.25; return v.set(base.x + Math.sin(an) * 11, base.y + 3, base.z + Math.cos(an) * 11); } v.copy(w.mark).sub(base).multiplyScalar(.62).add(base).y = base.y + 5.4; return v; }

    function step(dt) {
      // the elbow snaps back and throws you up at his crown: whoever got this far has understood it, the rest is one press
      if (fling > 0 && (fling -= dt) <= 0 && G.game.state === 'playing') { a.copy(base).setY(base.y + H + 1.1); const rise = Math.max(2, a.y - G.player.pos.y), vy = launchSpeed(rise); b.copy(a).sub(G.player.pos).setY(0); const L = b.length() || 1; b.multiplyScalar(Math.max(0, L - 1.5) / L / (vy / 34)); if (b.length() > 11) b.setLength(11); G.player.launch(b.setY(vy).clone(), { state: 'bounce' }); }
      t += dt; const P = G.player.pos, live = G.game.state === 'playing', d = Math.hypot(P.x - base.x, P.z - base.z);
      if (state === 'sleep') { if (live && d < R - 3) { state = 'wake'; t = 0; G.events.emit('boss:start', {}); G.cam?.shake?.(.5, .9); } }
      else if (state === 'wake') { if (t > 1.8) { setPhase(1); state = 'idle'; t = 0; } }
      else if (state === 'open') { sea = Math.max(-3, sea - dt * 5); if (t > .35 && !finale) finale = createFinale(G, base, () => [object, ...(rig.parts || [])], H); finale?.step(dt); }
      if (state !== 'crash') mid.active = false; if (phase && !dead) {
        crownT = Math.max(0, crownT - dt); rideT = Math.max(0, rideT - dt); arms = clamp(arms + (phase === 2 ? -2 : 2) * dt, 0, 1);
        if (!['cTell', 'charge', 'crash', 'skid'].includes(state)) { maw.active = good.visible = lane.visible = false; if (phase !== 2 || state === 'idle' || state === 'reel') base.lerp(origin, 1 - Math.exp(-(phase === 2 ? .7 : 2.2) * dt)); }
        const zone = G.game.level?.cameraZones?.[0]; if (zone) { zone.pitch = phase === 2 ? .4 : phase === 3 ? .3 : .2; zone.dist = phase === 2 ? 15 : 14; }
        if (phase === 3) {
          tide += dt; sea = Math.min(origin.y + (tide < 3.4 ? .1 : 1.5), sea + dt * (sea < origin.y - .1 ? 4 : .5));   // a film of water first: you have three and a half seconds to find a footing
          washCool -= dt;
          if (live && P.y < sea - .3 && washCool <= 0 && !['zip', 'cine'].includes(G.player.state)) {   // the tide costs one hit and throws you at the nearest footing
            washCool = .9; const p = posts.reduce((m, q) => q.pos.distanceToSquared(P) < m.pos.distanceToSquared(P) ? q : m); G.fx.burst('splash', a.set(P.x, sea, P.z), { scale: 1.6 }); G.audio.sfx?.('splash', { pos: P }); if (!G.player.invulnerable && !(helps() && falls > 1) && G.time.t > dryT) { dryT = G.time.t + (helps() ? 7 + 2 * helps() : 3.5); G.player.hurt({ damage: 1, from: a.copy(P).setY(sea - 2), knock: 0 }); }
            if (G.game.state === 'playing' && G.player.state !== 'dead') { b.copy(p.pos).sub(P).setY(0).divideScalar(1.05).clampLength(0, 16); P.y = sea; G.player.launch(b.setY(20).clone(), { state: 'bounce' }); }
          }
        }
        if (!['stagger', 'reel', 'charge', 'crash', 'skid'].includes(state) && !(state === 'cTell' && t > PQ[2].tell - .28)) { const want = Math.atan2(P.x - base.x, P.z - base.z); let e = (want - yaw) % (Math.PI * 2); if (e > Math.PI) e -= 2 * Math.PI; if (e < -Math.PI) e += 2 * Math.PI; const pinned = claws.some(w => w.mode === 'stuck' || w.mode === 'slam' || w.mode === 'sweep'); yaw += clamp(e, -1, 1) * dt * (pinned ? .12 : 1.5); }
        if (state === 'idle') { if (live && (rest -= dt) <= 0 && (phase !== 3 || base.distanceTo(origin) < .3)) choose(); }
        else if (state === 'cTell') {
          face = Math.min(1, face + dt * 6); if (Math.floor(t * 9) !== Math.floor((t - dt) * 9)) for (const s of [-1, 1]) G.fx.burst('dust', local(s * 6.5, .3, -3, a).clone(), { n: 6, scale: 2.4 }); dirC.set(Math.sin(yaw), 0, Math.cos(yaw));
          good.visible = false; let L = misses ? 60 : 30, bestA = 0; /* a charge that hit nothing: the next time he runs into the pillar nearest to his line by himself, so that one SEES it once */ for (const p of posts) if (p.up) { b.copy(p.pos).sub(base).setY(0); const D = b.length(), an = b.divideScalar(D || 1).dot(dirC); if (an > (misses ? .70 : .955) && D < L + 3 && (!misses || an > bestA)) { if (misses) bestA = an; if (t > PQ[2].tell - .28) { dirC.copy(b); yaw = Math.atan2(b.x, b.z); } L = D - 1; good.visible = true; good.position.copy(p.pos).y += 2.9; good.rotation.y = p.an; } }   // a little generous: near enough to a pillar counts as lined up
          lane.visible = true; lane.position.copy(base).y += .07; lane.rotation.y = Math.atan2(dirC.x, dirC.z); lane.scale.set(8.5, 1, L); lane.material.uniforms.k.value = Math.min(1, t / .45); lane.material.uniforms.t.value = t;
          if (t >= PQ[2].tell) { state = 'charge'; t = 0; v = 6; maw.active = false; G.events.emit('boss:charge', { pos: base }); G.audio.sfx?.('boss_roar', { pos: base, gain: .7 }); }
        } else if (state === 'charge') {
          lane.visible = t < .25; v = Math.min(22, v + 34 * dt); base.addScaledVector(dirC, v * dt); if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) { G.fx.burst('dust', a.copy(base).addScaledVector(dirC, 4).clone(), { n: 5, scale: 2 }); G.cam?.shake?.(.1, .1); }
          const x = P.x - base.x, z = P.z - base.z; if (Math.hypot(x, z) < 6.3 && P.y - base.y < 7.5) C.hurt(base, { knock: 15 });
          const p = posts.find(q => q.up && Math.hypot(q.pos.x - base.x, q.pos.z - base.z) < 6.9);
          if (p) { state = 'crash'; t = 0; stay = 9 + 1.5 * Math.min(4, tries); /* who did not make it up the pillar gets a little longer each time; who hits the crown does not wait for it */ good.visible = false; post = p; misses = 0; p.from = base.clone(); b.copy(base).sub(p.pos).setY(0).normalize(); p.to = p.pos.clone().addScaledVector(b, 12.5); p.axis.set(b.z, 0, -b.x); G.hitstop(.12); C.feel('slam', a.copy(p.pos).setY(base.y + 3)); G.cam?.shake?.(.8, .6); G.events.emit('boss:crash', { pos: p.pos }); G.events.emit('boss:stagger', { time: 7 }); shake = 1; }
          else if (Math.hypot(base.x - origin.x, base.z - origin.z) > 20.5) { state = 'skid'; t = 0; good.visible = false; misses++; G.cam?.shake?.(.35, .4); }
        } else if (state === 'crash') {
          face = Math.max(.25, face - dt); base.lerpVectors(post.from, post.to, out(Math.min(1, t / .5))); const k = clamp((t - .3) / .75, 0, 1), was = post.lean; post.lean = .808 * k * k; if (post.lean !== was) { post.shaft.quaternion.setFromAxisAngle(post.axis, post.lean).multiply(post.q0); if (k === 1) { G.cam?.shake?.(.5, .3); G.audio.sfx?.('slam', { pos: post.pos }); G.fx.burst('slam', a.copy(base).setY(base.y + 8).clone()); shake = .5; } }
          mid.active = k === 1 && t < stay - .2; if (mid.active) mid.pos.set(0, 7.2, 0).applyQuaternion(post.shaft.quaternion).add(post.pos).y += 1.5;
          if (k === 1) crownT = t < stay ? .3 : 0; if (t > stay) { tries++; shatter(post); post = null; state = 'idle'; rest = .8; if (posts.filter(q => q.up).length < 3) posts.forEach(q => { if (!q.up) raise(q); }); }
        } else if (state === 'skid') { face = Math.max(0, face - dt * 2); base.addScaledVector(dirC, Math.max(0, 5 - t * 9) * dt); if (Math.hypot(base.x - origin.x, base.z - origin.z) > 21.5) base.sub(origin).setLength(21.5).add(origin); if (t > 1.25) { if (misses >= 3) { misses = 0; staggerNow(4.5); } else { state = 'idle'; rest = .5; } } }
        else if (state === 'stagger') { if (t > stagger) { state = 'idle'; rest = .8; } }
        else if (state === 'reel') { if (t > 1.35 && t - dt <= 1.35) { if (phase !== 3 && hits < PQ[phase].hits) C.shock(a.copy(base), { max: 22, speed: 10, height: 1 }); G.audio.sfx?.('boss_roar', { pos: base }); G.cam?.shake?.(.4, .5); } if (t > reel) { if (hits >= PQ[phase].hits) setPhase(phase + 1); state = 'idle'; } }
        else if (state === 'spit') { face = Math.min(1, face + dt * 5); if (t > .8 && spitN && t > .8 + (3 - spitN) * .42) { spitN--; a.copy(P).setY(P.y + .7).addScaledVector(G.player.vel, .25); b.copy(a).sub(E.target.pos).normalize(); C.shoot(c.copy(E.target.pos).addScaledVector(b, 1.5), b, { owner: E, speed: 13 }); G.audio.sfx?.('spit', { pos: E.target.pos }); } if (t > 2.6) { state = 'idle'; rest = PQ[phase].rest; } }
        else if ((state === 'stomp' || state === 'sweep' || state === 'double') && t > 1 && claws.every(w => w.mode === 'home')) { state = 'idle'; rest = PQ[phase].rest; }
        
        if (phase === 3 && (toll -= dt) <= 0) { toll = 7.5; if (sea > origin.y + 1 && state !== 'stagger' && state !== 'reel' && !(rideT > 0)) { C.shock(a.copy(base).setY(sea), { max: 26, speed: 8.5, height: 1.9 }); shake = .6; G.fx.ringWave?.(crown.pos, 14, TELL); } }
        // it will not carry you around on its head: linger on top while the crown is dark and it bucks you off
        if (P.y > base.y + H - 3.5 && d < 4.5 && G.player.grounded) { if ((onTop += dt) > (crownT > 0 ? 3 : .8)) { onTop = 0; shake = 1; b.copy(P).sub(base).setY(0); if (b.lengthSq() < .1) b.set(Math.sin(yaw), 0, Math.cos(yaw)); G.player.launch(b.normalize().multiplyScalar(13).setY(11), {}); } } else onTop = 0;
      }
      if (!['spit', 'cTell', 'charge', 'crash', 'skid'].includes(state)) face = Math.max(0, face - dt * 4);
      for (const w of claws) { stepClaw(w, dt); if (dead) w.open = Math.max(0, w.open - dt * 6); }
      holder.position.copy(base); crown.pos.copy(base).y += H; crown.active = crownT > 0 && !dead; local(0, 2.6, 6.1, E.target.pos);
    }
    function reset() { if (dead || state === 'sleep') return; const p = Math.max(1, phase); for (const w of claws) { homeOf(w, w.pos); w.body.position.copy(w.pos); w.mover.enabled = false; w.stood = 0; mode(w, 'home'); w.lit = 0; w.second = false; w.target.active = false; } for (const m of marks) m.visible = false; crownT = stagger = rideT = 0; phase = p; falls++; all += hits ? 1 : 2; hits = helps() ? Math.min(hits, PH[p].hits - 1) : Math.max(0, hits - 1); tire(p); misses = 0; if (post) { shatter(post); post = null; } if (phase < 3) for (const q of posts) if (!q.up) raise(q); toll = 5; maw.active = false; lane.visible = false; base.copy(origin); v = 0; state = 'idle'; rest = 2; G.events.emit('boss:reset', { phase }); }  // you keep the phase you reached
    // he does not kill you, he tries your bell on (hat.js). Exactly as long as falling costs anywhere else (1.1 s), and any button cuts it short
    const hat = E.hat = createHat(G, E, rig); let wait = 0; const off1 = G.events.on('player:death', () => { if (dead || state === 'sleep') return; for (const w of claws) if (w.mode !== 'home') { w.target.active = false; mode(w, 'home'); } wait = .2; hat.lose(); });
    const off = G.events.on('player:respawn', () => { reset(); hat.land(); });

    let tilt = 0;
    function frame(dt, real) {
      finale?.frame(dt, real); hat.frame(dt, real); if (G.game.state === 'dead' && hat.on && (wait -= real) < 0 && ['jump', 'throw', 'slam'].some(k => G.input[k]?.pressed)) G.game._respawn = Math.min(G.game._respawn, .02);
      shake = Math.max(0, shake - dt * 1.3); object.position.copy(base); object.rotation.y = yaw; G.art.water?.(sea > origin.y - 2.5 && phase === 3 ? sea + Math.sin(G.time.t * 1.4) * .06 : null); const sag = state === 'stagger' ? .22 * Math.min(1, t * 4) : 0;
      object.rotation.z = Math.sin(G.time.t * 26) * .05 * shake; const lean = state === 'cTell' ? -.2 * Math.min(1, t * 2.5) - .02 * Math.sin(t * 50) : state === 'charge' ? .2 : state === 'crash' ? -.1 : 0; tilt += (lean - tilt) * Math.min(1, dt * 14); object.rotation.x = tilt + sag * .5 + Math.sin(G.time.t * 21) * .04 * shake;
      const peek = state === 'sleep' && E.peek; const show = arms > .4 || dead || state === 'cTell' || (state === 'charge' && t < .15); const anim = state === 'open' || state === 'crash' ? 'stagger' : state === 'cTell' ? 'spit' : state === 'charge' || state === 'skid' ? 'sweep' : state === 'idle' ? 'idle' : state;
      if (finale?.pose) { object.rotation.set(0, finale.pose.yaw, 0); rig.set(finale.pose); } else rig.set({ anim: peek ? 'open' : anim, t, k: 0, open: face, crack: phase ? (phase - 1) + hits / PQ[phase].hits * .9 : 0, look: G.player.pos, vain: hat.trying, clawL: show ? { pos: claws[0].pos, open: claws[0].open } : undefined, clawR: show ? { pos: claws[1].pos, open: claws[1].open } : undefined });
      [claws[0].jointT, claws[1].jointT, crown, mid].forEach((tg, i) => { const o = orbs[i]; o.visible = tg.active; if (tg.active) { o.position.copy(tg.pos); o.children[1].lookAt(G.camera.position); o.scale.setScalar(1 + Math.sin(G.time.t * 9) * .08); } });
    }
    return { object, ctl: E, step, frame, dispose() { off(); off1(); hat.dispose(); finale?.dispose(); G.art.water?.(null); for (const m of [mover, ...claws.map(w => w.mover), ...posts.flatMap(p => [p.fm, p.sm])]) G.physics.removeMover(m); G.targets.remove(maw); lane.material.dispose(); good.geometry.dispose(); G.scene.remove(holder, lane, good, ...claws.map(w => w.body), ...posts.flatMap(p => [p.foot, p.shaft]), ...orbs, ...marks); rig.dispose?.(); C.boss = null; for (const w of claws) { G.targets.remove(w.target); G.targets.remove(w.jointT); } G.targets.remove(crown); G.targets.remove(mid); } };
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
    arms.forEach((x, i) => { const s = i ? o.clawR : o.clawL; for (const m of [x.claw, ...x.segs]) m.visible = !!s; if (!s) return; x.claw.position.copy(s.pos); x.claw.rotation.y = object.rotation.y; x.upper.rotation.x = -s.open * 1.1; x.inner.emissiveIntensity = s.open * 2.4;
      sh.set(x.side * 4.6, 5.2, 3).applyMatrix4(object.matrixWorld); el.copy(sh).lerp(s.pos, .42).y = object.position.y + 6.2;
      [[sh, el], [el, s.pos]].forEach(([p, q], k) => { const m = x.segs[k]; m.position.copy(p).lerp(q, .5); m.scale.z = p.distanceTo(q); m.lookAt(q); }); });
  } };
}
