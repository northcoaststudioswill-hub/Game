// The rising sea, and the bell that falls into it. (Knox)
import * as THREE from 'three';
import { fearShot } from '../cine/bells.js';
import { vec } from './index.js';
const a = new THREE.Vector3(), b = new THREE.Vector3(), clamp = THREE.MathUtils.clamp;

export function installFlood(G, C) {
  // def {trigger: gong id, from, to, home:[x,y,z] where it throws people who fall outside, half: tower half width}
  // Fairness: it never kills outright. It costs one hit and throws you up with everything refunded. It hurries when you are far ahead and waits when you are close.
  G.spawners.flood = def => {
    const pos = vec(def.pos), home = vec(def.home); let y = def.from, on = false, cp = def.from, safe = null, help = 1, wait = 0, cool = 0, high = 0, lastUp = 0, t = 0, mercy = 0;   // mercy: who has died here twice pays nothing any more for a bath, he is only thrown back up (Pip)
   
    const F = { get y() { return on ? y : -Infinity; }, get on() { return on; }, get speed() { return speed; }, start, _set(v) { y = v; } }; let speed = 0; C.flood = F;
    function start() { if (on) return; on = true; y = def.from; wait = 6; cp = G.player.pos.y; high = cp; G.events.emit('flood', { level: G.game.levelId, pos }); G.audio.sfx?.('greatbell', { pos }); G.cam?.shake?.(.5, 1.4); G.art.pulse?.(pos, 90, 2); }
    const offs = [G.events.on('gong', e => { if (e.id === def.trigger) start(); }), G.events.on('checkpoint', e => { cp = e.pos.y; }), G.events.on('player:death', () => { if (on) { help = Math.max(.5, help - .15); mercy++; } }),
      G.events.on('player:respawn', e => { if (on && !e?.soft) { y = Math.max(def.from - 4, Math.min(y, cp - 13)); wait = 3; high = cp; safe = null; } })];
    return {
      flood: F,
      step(dt) {
        t += dt; cool -= dt; if (!on) return; const P = G.player, live = G.game.state === 'playing', gap = P.pos.y - y;
        if (P.pos.y > high + .5) { high = P.pos.y; lastUp = t; }
        if (live && P.grounded && !P.groundMover && gap > .5) (safe ??= new THREE.Vector3()).copy(P.pos);
        wait -= dt; const stuck = t - lastUp > 6 ? .6 : 1;                                   // no progress for six seconds: it eases off
        const want = !live || wait > 0 || y >= def.to ? 0 : gap > 24 ? 7 : gap > 15 ? 3.2 : gap > 9 ? 1.5 : gap > 5 ? .95 : .6; speed += ((want > 3 ? want : want * help * stuck) - speed) * Math.min(1, dt * 1.5); y = Math.min(def.to, y + speed * dt);
        if (live && P.pos.y < y - .35 && cool <= 0 && !['zip', 'swim', 'cine'].includes(P.state)) {
          cool = .5; help = Math.max(.4, help * .85); wait = 4; const out = Math.max(Math.abs(P.pos.x - pos.x), Math.abs(P.pos.z - pos.z)) > (def.half || 99);
          G.fx.burst('splash', a.set(P.pos.x, y, P.pos.z), { scale: 1.6 }); G.audio.sfx?.('splash', { pos: P.pos });
          // It throws you back to the ledge you fell from, or to the nearest one still dry. You lose a hit, never your place in the climb.
          let to = out ? home : safe && safe.y > y + 1.5 ? safe : null; if (!to) { let bd = 1e9; for (const l of def.ledges || []) if (l[1] > y + 1.5) { const D = Math.hypot(l[0] - P.pos.x, l[2] - P.pos.z) + (l[1] - y) * 1.2; if (D < bd) { bd = D; to = b.set(...l); } } }
          if (!out && !P.invulnerable && mercy < 2) P.hurt({ damage: 1, from: a.copy(P.pos).setY(y - 2), knock: 0 });
          if (P.state !== 'dead' && G.game.state === 'playing') { P.pos.y = y; const up = to ? Math.sqrt(2 * 36 * (Math.max(1, to.y - y) + 1.6)) : 21, T = up / 36 + .22, v = new THREE.Vector3(0, Math.min(up, 46), 0); if (to) { if (!out) y = Math.min(y, to.y - 10); v.x = (to.x - P.pos.x) / T; v.z = (to.z - P.pos.z) / T; const h = Math.hypot(v.x, v.z); if (h > 22) { v.x *= 22 / h; v.z *= 22 / h; } } P.launch(v, { state: 'bounce' }); }
        }
      },
      frame() { if (!G.ride?.on) G.art.water?.(on ? y + Math.sin(G.time.t * 1.3) * .12 : null); },
      dispose() { for (const o of offs) o(); G.art.water?.(null); C.flood = null; },
    };
  };

  // The end of the cathedral: ring the great bell, its rope snaps, it falls into the flood, and something puts it on.
  G.spawners.greatfall = def => {
    const pos = vec(def.pos), R = def.r || 4.4, object = new THREE.Group(), prof = [[0, 0], [.34, -.02], [.52, -.12], [.6, -.35], [.64, -.75], [.72, -1.15], [.88, -1.45], [1, -1.62], [.97, -1.68], [.86, -1.5], [.68, -1.12], [.56, -.6], [.4, -.2], [0, -.12]].map(p => new THREE.Vector2(p[0] * R, p[1] * R));
    const mat = new THREE.MeshStandardMaterial({ color: 0xb98a35, emissive: 0xffe7a0, emissiveIntensity: .25, roughness: .32, metalness: .75, side: THREE.DoubleSide }), bell = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), mat); for (const y of [-.42, -1.28]) { const band = new THREE.Mesh(new THREE.TorusGeometry((y < -1 ? .8 : .63) * R, .05 * R, 8, 48).rotateX(Math.PI / 2), mat); band.position.y = y * R; bell.add(band); }
    let nice = null; if (G.chars.finishBell) { try { nice = G.chars.finishBell({ r: R, great: true }); bell.material = new THREE.MeshBasicMaterial({ visible: false }); for (const c of bell.children) c.visible = false; bell.add(nice.object); } catch (e) { nice = null; bell.material = mat; for (const c of bell.children) c.visible = true; } }   // the same bell the Hermit wears later, still whole
    bell.castShadow = !nice; const rope = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 1.4, 7).translate(0, .6, 0), new THREE.MeshStandardMaterial({ color: 0xc7a46b, roughness: .9 })); object.add(bell, rope); object.position.copy(pos);
    let st = 0, t = 0, vy = 0, rig = null, splashed = false; const W = def.water ?? pos.y - 20;
    const target = G.targets.add({ pos: pos.clone().setY(pos.y - R * .85), radius: R * .8, kind: 'bell', bounce: 1, active: true, onRing() { if (st) return; st = 1; t = 0; target.active = false; nice?.ring?.(1, 1); G.game.setState('cutscene'); G.player.setCine(true); C.flood?._set(W); G.events.emit('bell:great', { pos: target.pos }); G.hitstop(.14); G.cam?.shake?.(.7, 1); G.art.pulse?.(target.pos, 260, 2); } });
    let face = null; const view = new THREE.Vector3(), look = new THREE.Vector3(), seat = new THREE.Vector3(pos.x + 11, pos.y - 15.4, pos.z + 4);
    return {
      object, target, get stage() { return st; },
      step(dt) {
        t += dt; if (!st) return;
        if (st === 1) { G.player.pos.lerp(seat, 1 - Math.exp(-3 * dt)); if (t > 1.7) { st = 2; t = 0; rope.visible = false; G.audio.sfx?.('crumble', { pos }); G.events.emit('bell:fall', { pos }); } }
        else if (st === 2) { G.player.pos.copy(seat); vy -= 22 * dt; bell.position.y += vy * dt; bell.rotation.z += dt * .35; if (!splashed && pos.y + bell.position.y - R < W) { splashed = true; G.cam?.shake?.(.9, .8); for (let i = 0; i < 7; i++) { const an = i / 7 * 6.28; G.fx.burst('splash', a.set(pos.x + Math.cos(an) * 5, W, pos.z + Math.sin(an) * 5), { scale: 2.6 }); } G.fx.column?.(a.set(pos.x, W, pos.z).clone(), { height: 20, radius: 3.4, life: 1.3 }); G.audio.sfx?.('splash', { pos, gain: 1 }); G.audio.sfx?.('slam', { pos }); } if (bell.position.y < W - pos.y - 9) { st = 3; t = 0; object.visible = false; G.events.emit('silence', { time: 1.2 }); } }
        else if (st === 3 && t > 1.3) { st = 4; t = 0; rig = G.chars.hermit?.(); if (rig) { G.scene.add(rig.object); G.audio.sfx?.('boss_roar', { pos }); G.cam?.shake?.(.5, 1.6); G.events.emit('hermit:wake', { pos }); } }
        else if (st === 4 && t > 3.6) { st = 5; face?.end(); G.player.setCine(false); if (!G.ride?.start(pos)) G.game.completeLevel(); }
      },
      frame(dt) {
        if (!st) { bell.rotation.x = Math.sin(G.time.t * .8) * .02; return; } if (st === 1) bell.rotation.x = Math.sin(t * 4.4) * .34 * Math.exp(-t * .3);
        mat.emissiveIntensity = st === 1 ? .25 + 1.2 * Math.exp(-t * 1.4) : .2;
        if (rig && st >= 4) { const k = clamp(t / 1.9, 0, 1), e = 1 - (1 - k) ** 3, y = W - 15 + e * 11.5; rig.object.position.set(pos.x, y, pos.z); rig.object.rotation.y = Math.atan2(view.x - pos.x, view.z - pos.z); const s = Math.sin(rig.object.rotation.y), c = Math.cos(rig.object.rotation.y), claw = sd => a.set(pos.x + c * sd * 8.5 + s * 4.5, y + 5.5 + e * 1.5, pos.z - s * sd * 8.5 + c * 4.5).clone(); rig.set({ anim: 'wake', t, k, open: k * .4, crack: 0, look: view, clawL: { pos: claw(-1), open: 0 }, clawR: { pos: claw(1), open: 0 } }); }
        if (rig) for (const o of G.entities) if (o.target?.kind === 'gong' && o.object && o.object.position.distanceTo(pos) < 16) o.object.visible = false; if (st === 5) return;   /* the ride has begun: the lens is hers. Until 06:15 this line was missing, and the whole ride home was seen from up here */ const C0 = G.camera; if (st <= 1) { view.set(pos.x + 5, pos.y - 11, pos.z + 19); look.set(pos.x, pos.y - 4, pos.z); } else if (st === 2) { view.set(pos.x + 3, pos.y - 7.5, pos.z + 15.5); look.set(pos.x, Math.max(W, pos.y + bell.position.y - 3), pos.z); } else { { const k = clamp((st === 3 ? t : t + 1.3) / 2.6, 0, 1), e = k * k * (3 - 2 * k); view.set(pos.x + 3 - e * 4, pos.y - 7.5 - e * 5.2, pos.z + 15.5 + e * .5); look.set(pos.x, W + 1 + e * 2, pos.z); } }
        C0.position.copy(view); C0.position.x += Math.sin(G.time.t * 31) * (st === 4 ? .06 * Math.max(0, 1.6 - t) : 0); C0.lookAt(look); if (st === 4 && t > 2.1) (face ??= fearShot(G, seat, pos)).frame(t - 2.1, C0);   // and he who looks at it (cine/bells.js, Kit)
      },
      dispose() { face?.end(); if (rig) { G.scene.remove(rig.object, ...(rig.parts || [])); rig.dispose?.(); } nice?.dispose?.(); mat.dispose(); bell.geometry.dispose(); },
    };
  };
}
