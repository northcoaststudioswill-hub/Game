// PULL (Esme). See moves/index.js for the contract. A BUTTON OF ITS OWN (the client, 31 December: 'i dont like move being on X'): THROW flies him to everything, loose or fixed, as it always did; PULL (Y, LB, L, R, wheel) brings what is loose to him.
// So every loose thing asks: I to you, or you to me? Pull reaches further than the clapper (27 m against 11) and all round him; what he would get now has a glowing float. Whatever wears a red float is loose.
//   Pull in the air: a loose GONG comes to his body, he rings it and goes up as with any gong. A loose CRATE comes under his feet and carries him. One step each, then it swims home: nobody flies for ever on one gong.
//   Pull on the ground: it comes and waits over his head (gong, pot: jump into it, or pull again and it flies) or lies down before him as a step (crate).
//   HOLD pull on the ground: it stays on the rope behind him, heavy. LET GO: it flies where he looks; the water stops it after about 12 m and there it hangs, a step he has put there himself.
//   What flies hits: a pot or crate breaks a creature, a gong cracks it.
// G.moves.all.pull.loose(def) makes one: { kind: 'gong' | 'crate' | 'pot' | 'lid', pos, r, size: [w, h, d], peg: false, stay } ; .potted(def): a creature under a pot (base: 'snapper' | 'charger').
import * as THREE from 'three';
export const PULL = { far: 27, come: 34, tow: 2.7, throwV: 27, drag: 1.9, stay: 7, wait: 5, home: 15, over: 4.7, /* so high that he meets it at the top of his jump: lower, and it carried him no further than his own two jumps */ hold: .28, /* a slightly long tap stays a tap (Pip) */ reach: 18 };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), toV = p => p.isVector3 ? p.clone() : V(...p);
export default function create(G) {
  const list = new Set(), V4 = V(), a = V(), b = V(), dir = V(), DOWN = V(0, -1, 0); const line = { active: true, pos: V(), radius: 1, kind: 'rope' }; let K = null, has = null, near = null, shares = false, nearT = 0, heldT = 0, floatM = null, bead = null, touchCd = 0;
  const body = () => a.set(G.player.pos.x, G.player.pos.y + .75, G.player.pos.z), flying = () => !G.player.grounded && G.player.state !== 'zip';
  const mats = () => { floatM ??= new THREE.MeshStandardMaterial({ color: 0xff4a38, roughness: .5, emissive: 0x7a1208, emissiveIntensity: .35 }); bead ??= new THREE.MeshStandardMaterial({ color: 0xffe2b0, roughness: .8 }); };

  function shape(L, d) {
    mats(); const float = L.float = floatM.clone(); const o = new THREE.Group(), M = n => G.art.material(n), add = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; o.add(q); return q; };
    if (d.look) { if (L.kind === 'crate') { L.top = add(new THREE.BoxGeometry(...L.size), M('wood')); L.top.visible = false; L.top.userData.surface = 'wood'; } o.rotation.order = 'YXZ'; L.look = d.look(float); o.add(L.look); }   /* its own picture; the box under it only carries */
    else if (L.kind === 'gong') { const g = L.gong = G.chars.gong({ r: L.r }); g.object.position.y = 0; o.add(g.object); add(new THREE.TorusGeometry(L.r * .85, .2, 8, 20).rotateX(Math.PI / 2), float, 0, -L.r - .3, 0); }
    else if (L.kind === 'pot') { const pts = [[.12, .78], [.42, .74], [.5, .6], [.62, .3], [.8, -.1], [.86, -.45], [.92, -.62], [.98, -.62]].map(p => new THREE.Vector2(...p)); add(new THREE.LatheGeometry(pts, 14), M('coral_b')); add(new THREE.TorusGeometry(.6, .15, 8, 18).rotateX(Math.PI / 2), float, 0, .38, 0); }
    else { const [w, h, z] = L.size; L.top = add(new THREE.BoxGeometry(w, h, z), M('wood')); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(.22, h + .08, z + .08), M('wood_dark'), s * w * .3); } for (const s of [-1, 1]) add(new THREE.CapsuleGeometry(.24, z * .72, 4, 10).rotateX(Math.PI / 2), float, s * (w / 2 + .18), -h * .1, 0); L.top.userData.surface = 'wood'; }
    return o;
  }
  // the slack rope to the sea bed: beads, so that one sees from afar that nothing holds it
  function rope(L) {
    if (L.peg === false) return null; const g = G.physics.raycast(a.copy(L.home), DOWN, 16), end = g ? g.point.clone() : L.home.clone().add(V(0, -5, 0)), N = 9, m = new THREE.InstancedMesh(new THREE.SphereGeometry(.17, 7, 5), bead, N), q = new THREE.Matrix4(); m.frustumCulled = false; m.userData.noLens = true; G.scene.add(m);
    return { m, draw() { const near = L.object.position.distanceTo(L.home) < 3.2; for (let i = 0; i < N; i++) { const u = i / (N - 1), s = Math.sin(u * Math.PI); if (near) a.copy(end).lerp(L.object.position, u * .93).add(V(s * .9, -s * .5, s * .35)); else a.copy(end).add(V(Math.sin(u * 9) * u * 1.1, .12 + s * .5, Math.cos(u * 7) * u)); q.makeTranslation(a.x, a.y, a.z); m.setMatrixAt(i, q); } m.instanceMatrix.needsUpdate = true; }, off() { G.scene.remove(m); m.geometry.dispose(); } };
  }

  function loose(d) {
    const L = { kind: d.kind || 'gong', r: d.r || (d.kind === 'pot' ? .8 : .95), size: d.size || [3.2, .8, 3.2], home: toV(d.pos), vel: V(), state: 'home', t: 0, stood: 0, peg: d.peg, id: d.id, far: d.far ?? 99, worn: null, gone: false }; const solid = L.kind === 'crate' || L.kind === 'lid', hh = L.size[1] / 2;
    const object = L.object = shape(L, d), pos = object.position; pos.copy(L.home); object.rotation.y = d.yaw || 0; object.updateMatrixWorld(true); const phase = L.home.x * 1.3 + L.home.z; let line = null, tilt = 0, on = false, dim = 1;
    L.mover = solid ? { object, colliders: [L.top], velocity: V() } : null;
    const target = L.target = G.targets.add({ pos: pos.clone(), radius: solid ? Math.max(L.size[0], L.size[2]) * .42 : L.r, kind: 'gong', bounce: d.bounce ?? 1.2, loose: L, mesh: L.top, onRing() { if (L.worn) { G.audio.sfx('clank', { pos }); G.fx.burst('spark', pos, { count: 5 }); return undefined; } /* the pot sits fast: throwing at it rings nothing loose, it has to be pulled */ L.gong?.ring(1); L.used = true; G.fx.burst('spark', pos); L.vel.set(0, -7, 0); go('knock'); if (!L.gong) G.audio.sfx('step_wood', { pos }); return undefined; } });
    const go = s => { L.state = s; L.t = 0; if (has === L && s !== 'tow' && s !== 'wait') has = null; const solidNow = solid && (s === 'home' || s === 'rest'); if (solidNow && !on) { object.rotation.x = object.rotation.z = 0; object.updateMatrixWorld(true); G.physics.addMover(L.mover); on = true; } if (!solidNow && on) { G.physics.removeMover(L.mover); on = false; } if (s === 'home') L.used = false; target.active = !L.gone && !L.used && (s === 'home' || s === 'rest' || s === 'come' || s === 'tow' || s === 'wait'); };
    L.go = go; L.solid = solid; L.push = (x, z) => { if (L.state === 'home') go('rest'); L.vel.x += x; L.vel.z += z; }; if (d.worn) { L.worn = d.worn; }
    L.fling = () => {   /* where he looks; if a creature stands roughly there, at it */
      const P = G.player, m = K?.mag > .1; dir.copy(m ? K.wish : P.facing).setY(0).normalize(); let prey = null, bs = .72; body();
      for (const t of G.targets.list) { if (!t.active || t.kind !== 'enemy' && !t.loose?.worn) continue; b.copy(t.pos).sub(a); const l = b.length(); if (l > PULL.reach || l < .5) continue; const s = b.dot(dir) / l - l * .006; if (s > bs) { bs = s; prey = t; } }
      pos.copy(a).addScaledVector(dir, .9); if (solid) pos.y -= .5; if (prey) L.vel.copy(prey.pos).sub(pos).normalize().multiplyScalar(PULL.throwV * 1.1); else L.vel.copy(dir).multiplyScalar(PULL.throwV).add(b.set(P.vel.x * .35, 2.2 + Math.max(0, P.vel.y) * .3, P.vel.z * .35));
      G.audio.sfx('throw', { rate: .7 }); G.fx.burst('ring', pos, { count: 6 }); G.cam?.kick?.(3); go('free');
    };
    function hits() {
      for (const o of list) if (o !== L && o.worn && o.object.position.distanceTo(pos) < L.r + o.r + .4) { o.worn = null; o.freed?.(); o.shatter(); G.cam?.shake?.(.3, .2); G.hitstop(.05); L.vel.multiplyScalar(-.2); return L.kind === 'pot' ? shatter() : go('knock'); }   /* pot on pot: both break, and the creature sits in the open, dazed */
      for (const t of G.targets.near(pos, L.r + .35)) { const o = t.owner; if (t.kind !== 'enemy' || !o || o.dead) continue; G.events.emit('pull:hit', { pos }); G.cam?.shake?.(.25, .2);
        if (L.gong) { L.gong.ring(1); t.onSlam?.({ pos, dir: L.vel, radius: 2, power: 1, kind: 'slam' }); L.vel.multiplyScalar(-.25).setY(5); } else { o.smash?.(); L.vel.multiplyScalar(.3); if (L.kind === 'pot') return shatter(); } return go('knock'); }
    }
    function shatter() { G.audio.sfx('shellbreak', { pos }); G.fx.burst('dust', pos, { count: 18 }); if (d.once) { L.gone = true; go('gone'); object.visible = false; } else { object.visible = false; go('knock'); L.t = -1.2; } }
    // THINGS WITH WEIGHT (rolls: a cart, a barrel; floats: a boat). They lie on the ground, run downhill by themselves, bounce off walls, fall into the sea at y = d.sea; whoever stands on one goes with it
    const heavy = !!(d.rolls || d.floats), foot = d.foot ?? (solid ? hh : L.r); let rumble = 0, wet = false;
    function roll(dt, stand) {
      const g = G.physics.raycast(a.copy(pos).setY(pos.y + .7), DOWN, 9, m => m === L.top), sea = d.sea !== undefined ? d.sea + (d.floats ? .34 - (stand ? .1 : 0) : .26) : -1e9, n = g && g.normal.y > .5 ? g.normal : null, land = n ? g.point.y + foot : -1e9, inSea = sea > land, floor = Math.max(sea, land), v = L.vel;
      v.y = Math.max(v.y - 32 * dt, stand ? -9 : -28); if (pos.y + v.y * dt <= floor || v.y <= 0 && pos.y - floor < .3) {
        if (inSea && !wet) { G.fx.burst('splash', b.set(pos.x, d.sea, pos.z), { scale: 1.2 }); G.audio.sfx('splash', { pos }); } else if (!inSea && v.y < -8) G.audio.sfx('step_wood', { pos, rate: .6 });
        wet = inSea; pos.y += (floor - pos.y) * (inSea ? Math.min(1, dt * 9) : 1); if (inSea) pos.y += Math.sin(G.time.t * 1.7 + phase) * .06 * dt; v.y = 0; if (!inSea) { v.x += n.x * n.y * 30 * dt; v.z += n.z * n.y * 30 * dt; } const k = Math.exp(-(inSea ? d.floats ? .3 : 2.6 : d.floats ? 2.4 : .28) * dt); v.x *= k; v.z *= k; }
      let sp = Math.hypot(v.x, v.z); if (sp > 15) { v.x *= 15 / sp; v.z *= 15 / sp; sp = 15; }
      if (sp > .05) { const h = G.physics.raycast(a.copy(pos), b.set(v.x / sp, 0, v.z / sp), sp * dt + (solid ? L.size[2] / 2 : L.r), m => m === L.top); if (h && Math.abs(h.normal.y) < .5) { const q = v.x * h.normal.x + v.z * h.normal.z; if (q < 0) { v.x -= 1.4 * q * h.normal.x; v.z -= 1.4 * q * h.normal.z; } if (sp > 3) G.audio.sfx('clank', { pos, rate: .8 }); } else { pos.x += v.x * dt; pos.z += v.z * dt; } }
      if (v.y !== 0) pos.y += v.y * dt; if (sp > .4) { const y = Math.atan2(v.x, v.z); let e = y - object.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); if (solid && Math.abs(e) > Math.PI / 2) e -= Math.sign(e) * Math.PI; object.rotation.y += e * Math.min(1, dt * (solid ? 2.5 : 12)); }
      if (solid) { const hx = Math.sin(object.rotation.y), hz = Math.cos(object.rotation.y), to = n && !inSea && v.y === 0 ? Math.atan((n.x * hx + n.z * hz) / n.y) : 0; object.rotation.x += (to - object.rotation.x) * Math.min(1, dt * 8); if (L.look?.userData.wheels) L.look.userData.wheels.rotation.x += (v.x * hx + v.z * hz) / foot * dt; } else object.rotation.x += sp / L.r * dt;
      if (!inSea && v.y === 0 && (rumble -= sp * dt) < 0) { rumble = 2.2; if (sp > 1.5) G.audio.sfx('step_wood', { pos, rate: .5 + sp * .02, gain: .5 }); } if (sp > 5) hits(); return sp;
    }
    L.shatter = shatter; L.step = dt => {
      L.t += dt; const P = G.player, t = L.t; if (L.gone) return; target.noAim = solid && P.groundMover === L.mover || L.state === 'come' || L.state === 'tow';
      if (L.worn) { const c = L.worn; if (c.dead) { L.worn = null; if (d.once) { shatter(); return; } go('back'); } else { pos.copy(c.pos); pos.y += d.hat ?? 1.15; target.pos.copy(pos); return; } }
      if (L.state === 'home' && heavy) { const stand = solid && P.groundMover === L.mover; L.vel.set(0, 0, 0); wet = !!d.floats; L.dip = (L.dip || 0) + ((stand && d.floats ? .1 : 0) - (L.dip || 0)) * Math.min(1, dt * 5); pos.copy(L.home); if (d.floats) pos.y += Math.sin(G.time.t * 1.3 + phase) * .05 - L.dip; }
      else if (L.state === 'home') { const w = Math.sin(G.time.t * 1.5 + phase), stand = P.groundMover === L.mover && solid; tilt += ((stand ? 0 : 1) - tilt) * Math.min(1, dt * 4); L.dip = (L.dip || 0) + ((stand ? .35 : 0) - (L.dip || 0)) * Math.min(1, dt * 5); pos.set(L.home.x, L.home.y + (solid ? .13 : .32) * w - L.dip, L.home.z); if (!solid) object.rotation.z = Math.sin(G.time.t * 1.1 + phase) * .22; }
      else if (L.state === 'come') {
        if (!P.grounded && P.vel.y < -4) P.vel.y = -4;   /* while something is coming he falls softly */
        if (L.cast > 0) { L.cast -= dt; L.t = 0; return; }   /* the rope is still on its way */
        body(); const air = !P.grounded; if (L.kind === 'lid') { b.copy(P.pos).addScaledVector(L.from, -5.2); b.y = P.pos.y + .5 + clamp((pos.distanceTo(b) - 2) / 5) * 3.4; } else if (solid) { if (air) b.set(P.pos.x + P.vel.x * .13, P.pos.y - hh - .1 + Math.min(0, P.vel.y) * .05, P.pos.z + P.vel.z * .13); else { b.copy(P.pos).addScaledVector(L.from, 2.9); b.y = P.pos.y + .55; } } else if (air) b.copy(a).addScaledVector(P.vel, .03); else b.copy(P.pos).addScaledVector(P.facing, .5).setY(P.pos.y + PULL.over);
        const l = b.distanceTo(pos), s = Math.min(L.v || PULL.come, 10 + t * 240) * dt; if (l > s) pos.addScaledVector(b.sub(pos), s / l); else pos.copy(b); object.rotation.y += dt * (L.gong ? 0 : 5) * (l > 1 ? 1 : 0);
        if (!air && has === L && G.input.pull.down && heldT > PULL.hold && pos.distanceTo(a) < 5) { L.vel.set(0, 0, 0); go('tow'); has = L; return; }
        if (heavy && !air && has === L && G.input.pull.down && heldT <= PULL.hold && t < 1) return;   /* from close by it would be there before one knows whether he holds */
        if (l <= s + .05) { if (!solid) { if (!air) { go('wait'); has = L; if (K) K.C.state = 'back'; } } else if (!air || L.kind === 'lid' || P.vel.y <= .5) { object.rotation.y = Math.round(object.rotation.y / (Math.PI / 2)) * Math.PI / 2; if (air && L.kind !== 'lid') { pos.set(P.pos.x + P.vel.x * .11, P.pos.y - hh - .05, P.pos.z + P.vel.z * .11);   /* a step ahead of him: whoever keeps the stick forward has it under him a little longer */ L.glide = V(P.vel.x, 0, P.vel.z).multiplyScalar(.85); L.used = true;   /* it has carried him once: used up until it is home again, or he would climb for ever on one crate */ } go('rest'); G.audio.sfx('step_wood', { pos }); G.fx.burst('ring', pos, { count: 8 }); if (K) K.C.state = 'back'; } }
        if (t > 2.2) { if (K) K.C.state = 'back'; go('back'); }
      } else if (L.state === 'tow') {   // heavy, on the rope: it follows, swings wide in the curve, never nearer than the rope is long
        b.copy(P.pos).addScaledVector(P.facing, -PULL.tow); b.y = P.pos.y + 1.25; L.vel.addScaledVector(a.copy(b).sub(pos), 62 * dt).multiplyScalar(Math.exp(-7.5 * dt)); L.vel.addScaledVector(a.copy(P.vel), Math.min(1, 5 * dt)); pos.addScaledVector(L.vel, dt); if (heavy && P.grounded) { const g = G.physics.raycast(a.copy(pos).setY(P.pos.y + 1.6), DOWN, 5, m => m === L.top); if (g) { pos.y += (g.point.y + foot - pos.y) * Math.min(1, dt * 14); L.vel.y = 0; if ((rumble -= Math.hypot(L.vel.x, L.vel.z) * dt) < 0) { rumble = 2.2; G.audio.sfx('step_wood', { pos, rate: .5, gain: .4 }); } } if (solid) object.rotation.y = Math.atan2(P.pos.x - pos.x, P.pos.z - pos.z); } b.copy(pos).sub(P.pos); const l = b.length(); if (l > 4.4) pos.copy(P.pos).addScaledVector(b, 4.4 / l); object.rotation.z = clamp(-L.vel.x * .02, -.4, .4);
      } else if (L.state === 'wait') { b.copy(P.pos).addScaledVector(P.facing, .45); b.y = (P.grounded ? P.pos.y : Math.min(pos.y - .1, P.pos.y + PULL.over)) + (P.grounded ? PULL.over : 0); pos.x += (b.x - pos.x) * Math.min(1, dt * 12); pos.z += (b.z - pos.z) * Math.min(1, dt * 12); if (P.grounded) pos.y += (b.y + Math.sin(t * 5) * .1 - pos.y) * Math.min(1, dt * 9); if (t > PULL.wait) go('back'); }
      else if (L.state === 'free') { L.vel.multiplyScalar(Math.exp(-PULL.drag * dt)); const s = L.vel.length() * dt, h = s > 1e-4 && G.physics.raycast(pos, b.copy(L.vel).normalize(), s + (solid ? L.size[0] / 2 : L.r) * .9); object.rotation.y += dt * 9 * (L.gong ? 0 : 1); if (h) { pos.copy(h.point).addScaledVector(h.normal, (solid ? L.size[0] / 2 : L.r) + .15); G.audio.sfx('clank', { pos }); G.cam?.shake?.(.15, .15); L.vel.set(0, 0, 0); } else pos.addScaledVector(L.vel, dt); hits(); if (L.state === 'free' && (h || L.vel.lengthSq() < 9 || t > 1.4 || heavy && t > .16)) { if (solid && !heavy) object.rotation.y = 0; wet = false; L.at = pos.clone(); go('rest'); } }
      else if (L.state === 'rest' && heavy) { if (L.glide) { L.vel.copy(L.glide); L.glide = null; } const stand = solid && P.grounded && P.groundMover === L.mover, sp = roll(dt, stand); L.at = null; if (stand) { L.stood += dt; L.left = 0; } if (stand || sp > .8) L.t = Math.min(L.t, 3); if (L.t > (d.stay ?? PULL.stay) || L.used && L.stood > .05 && !stand && (L.left = (L.left || 0) + dt) > 2.5) go('back'); }
      else if (L.state === 'rest') { L.at ||= pos.clone(); if (L.glide) { const s = L.glide.length() * dt; if (s < .01 || G.physics.raycast(a.copy(L.at), b.copy(L.glide).normalize(), L.size[0] * .6 + s, m => m === L.top)) L.glide = null; else { L.at.addScaledVector(L.glide, dt); L.glide.multiplyScalar(Math.exp(-1.7 * dt)); } } /* it skates on under him, with the speed he had */ const stand = solid && P.grounded && P.groundMover === L.mover; if (stand) { L.stood += dt; L.t = Math.min(L.t, PULL.stay - 1); if (L.stood > 2.2) L.at.y -= dt * 1.1; } if (!solid) pos.set(L.at.x, L.at.y + Math.sin(t * 2.2) * .18, L.at.z); else pos.copy(L.at); if (t > (d.stay ?? PULL.stay) || L.used && L.stood > .05 && !stand && (L.left = (L.left || 0) + dt) > 1.1) go('back'); }
      else if (L.state === 'knock') { L.vel.multiplyScalar(Math.exp(-3 * dt)); if (object.visible) pos.addScaledVector(L.vel, dt); if (t > .45) { object.visible = true; if (L.kind === 'pot' && !d.once && pos.distanceTo(L.home) > 1) pos.copy(L.home); go('back'); } }
      else if (L.state === 'back') { b.copy(L.home).sub(pos); const l = b.length(), s = Math.max(PULL.home, l * 1.6) * dt; if (l <= s) { pos.copy(L.home); object.rotation.set(0, d.yaw || 0, 0); go('home'); } else pos.addScaledVector(b, s / l); }
      if (L.state !== 'rest') { L.at = L.glide = null; L.stood = L.left = 0; } else if (heavy) object.updateMatrixWorld(true); target.pos.copy(pos);
    };
    L.frame = dt => { line ??= L.worn ? null : rope(L); line?.draw(); L.gong?.frame?.(dt); const w = L.state === 'back' || L.state === 'knock' ? .8 : 1; { const m = L.float, on2 = near === L || has === L; m.emissiveIntensity += ((on2 ? 1.5 + .5 * Math.sin(G.time.t * 9) : .3) - m.emissiveIntensity) * Math.min(1, (dt || .016) * 12); } dim += (w - dim) * Math.min(1, (dt || .016) * 8); object.scale.setScalar(solid && on ? 1 : dim); };
    L.dispose = () => { list.delete(L); L.float?.dispose(); if (on) G.physics.removeMover(L.mover); line?.off(); L.gong?.dispose?.(); if (has === L) has = null; }; list.add(L); if (solid) { on = false; go('home'); }
    return { object, target, loose: L, step: L.step, frame: L.frame, dispose: L.dispose };
  }
  // a creature under a pot: whoever wants to ring it must first take the pot, and then he has something in his hand
  function potted(d) {
    const e = G.spawners[d.base || 'snapper']({ ...d, type: d.base || 'snapper' }), p = G.addEntity(loose({ kind: 'pot', pos: d.pos, worn: e.ctl, once: true, hat: d.hat ?? (d.base === 'charger' ? 1.35 : 1.05), peg: false })), s0 = e.step, x0 = e.dispose, L = p.loose;
    e.step = dt => { s0?.(dt); if (L.worn && !e.ctl.dead && e.target) e.target.active = false; }; L.freed = () => { if (e.target && !e.ctl.dead) { e.target.active = true; e.ctl.state = 'stun'; e.ctl.time = 0; } }; e.dispose = () => { G.removeEntity(p); x0?.(); }; return e;
  }

  // what he would get if he pulled now: near, and roughly where he goes, but behind him counts too; nothing through a wall
  function pick() {   /* where the button is shared with the drop: only what lies before him and near, so that a drop is seldom taken for a pull */
    const P = G.player, k = K, dx = k?.mag > .1 ? k.wish.x : P.facing.x, dz = k?.mag > .1 ? k.wish.z : P.facing.z; let best = null, bs = Infinity; body();
    for (const L of list) { if (L.gone || L.used || !(L.state === 'home' || L.state === 'rest') || L.mover && P.groundMover === L.mover) continue; b.copy(L.object.position).sub(a); const d = b.length(); if (d > Math.min(PULL.far, L.far) || d < .6) continue; const f = Math.hypot(b.x, b.z) || 1, an = Math.acos(clamp((b.x * dx + b.z * dz) / f, -1, 1)) * Math.min(1, f / 3); if (shares && an > 1.15) continue; const s = d * .16 + an * 1.5 - (L === near ? .4 : 0); if (s >= bs) continue;
      const h = G.physics.raycast(a, dir.copy(b).normalize(), d - (L.solid ? L.size[0] / 2 : L.r) - .3); if (h && h.mesh !== L.top) { V4.copy(a).setY(a.y + 7); const e = b.copy(L.object.position).sub(V4).length(), u = G.physics.raycast(V4, b.normalize(), e - (L.solid ? L.size[0] / 2 : L.r) - .3); if (u && u.mesh !== L.top) continue; }   /* not through a wall, but over an edge above him */ bs = s; best = L; }
    return best;
  }
  function fetch(L, k) {
    if (L.worn) { L.worn = null; L.freed?.(); G.audio.sfx('clank', { pos: L.object.position }); G.fx.burst('dust', L.object.position, { count: 8 }); G.hitstop(.04); }
    const p = L.object.position, d = p.distanceTo(body()); L.from = V().copy(p).sub(G.player.pos).setY(0); if (L.from.lengthSq() < .01) L.from.copy(G.player.facing); L.from.normalize(); L.go('come'); has = L; heldT = 0; L.cast = d / 170; L.v = Math.max(PULL.come, d / .3); line.d = L.cast; line.radius = L.r;
    k.C.state = 'latched'; k.C.target = line; line.pos.copy(body()); if (G.player.grounded || G.player.state !== 'longjump') k.set('throw'); if (!G.player.grounded) G.player.vel.y = Math.max(G.player.vel.y, -1.5); if (k.mag < .1) k.face(L.from.x, L.from.z); G.events.emit('pull:come', { pos: p, kind: L.kind, dist: d }); G.audio.sfx('throw', { rate: 1.25 }); G.cam?.kick?.(-2);
  }
  if (G.spawners) { G.spawners.loose = loose; G.spawners.potted = potted; }
  return { loose, potted, list, button: 'pull', set shares(v) { shares = v; },
    get ready() { return !!near || !!has && has.state !== 'free'; },   /* a press on the button now belongs to pull */
    // he has no bell on, so no rope: whatever hung on it stays where it is
    drop() { const L = has; if (!L) return; has = null; if (L.state === 'tow') { L.at = null; L.go('rest'); } else if (L.state === 'come' || L.state === 'wait') L.go('back'); }, get near() { return near; }, get towing() { return has?.state === 'tow' ? has.object.position : null; },   /* where the heavy thing hangs behind him, for the figure: he leans away from it */
    start() { shares = false; has = near = null; heldT = touchCd = nearT = 0; }, end() { has = near = null; list.clear(); },
    step(dt, on, k) {
      K = k; const P = G.player, I = G.input, C = k.C; touchCd -= dt; if (!on) { near = null; return false; } if (I.pull.down) heldT += dt; else heldT = -1e3;   /* only the press that fetched it */
      if (has) {
        const L = has; if (L.state === 'come' || L.state === 'tow') { if (C.state !== 'latched' || C.target !== line) { if (L.state === 'tow') { L.at = null; L.go('rest'); } } else line.pos.copy(body()).lerp(L.object.position, L.state === 'come' && line.d > 0 ? clamp(1 - L.cast / line.d) : 1); }
        if (has === L && L.state === 'tow' && L.keep && !I.pull.down && !(I.throw.buffer > 0)) { C.state = 'back'; L.go('wait'); has = L; }   /* a place may ask that letting go does not count yet (scales/weights.js: the pan is still sinking): then it hangs over him as after a light press */
        else if (has === L && L.state === 'tow' && (!I.pull.down || I.throw.buffer > 0)) { I.throw.buffer = 0; C.state = 'back'; L.fling(); }   /* letting go, or throw: both let it fly */
        else if (has === L && L.state === 'wait' && I.pull.down && heldT > PULL.hold) { L.vel.set(0, 0, 0); C.state = 'latched'; C.target = line; line.pos.copy(L.object.position); L.go('tow'); has = L; }
        else if (has === L && L.state === 'wait' && I.pull.buffer > 0) { I.pull.buffer = 0; k.set('throw'); L.fling(); }
      }
      if ((nearT -= dt) <= 0) { nearT = 1 / 30; near = has ? null : pick(); }
      if (I.pull.buffer > 0 && !has && !P.bare && (C.state === 'home' || C.state === 'back' || C.state === 'hang') && P.state !== 'zip' && P.state !== 'slam') { const L = pick(); if (L) { I.pull.buffer = 0; near = null; fetch(L, k); } }
      // meeting it in the air is ringing it
      if (touchCd <= 0 && flying() && P.state !== 'slam') for (const L of list) { if (L.solid || L.worn || L.gone || L.used || L.state === 'tow' || L.state === 'back' || L.state === 'knock' || L.cast > 0 || L.state === 'free' && L.t < .3) continue; if (body().distanceTo(L.object.position) < L.r + .6 && P.vel.y < 13) { touchCd = .3; if (has === L) has = null; k.ring(L.target, 'pull'); break; } }
      return false;
    } };
}
