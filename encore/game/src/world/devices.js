// Moving parts of the shop (Moss): brass shutter gates, carpet checkpoints, the stage that becomes a ramp, the cup's case, the front doors, hints.
import * as THREE from 'three';
import { merge, strip } from './kit.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), ease = k => k * k * (3 - 2 * k);
export function registerDevices(G) {
  const S = G.spawners, playing = () => G.game.state === 'playing', mesh = (g, m, surface) => { const o = new THREE.Mesh(g, G.art.material(m)); o.castShadow = o.receiveShadow = true; o.userData.surface = surface || 'wood'; return o; };
  const broken = new Set(); G.events.on('level:unload', () => broken.clear()); G.events.on('centre:break', e => broken.add(e.floor));
  G.centreBroken = f => broken.has(f);

  // shutter gate: opens when the centrepiece of `floor` breaks, shuts for good on the way down. def {pos, width, height, yaw, floor}
  S.gate = d => {
    const w = d.width || 6.4, h = d.height || 5, object = new THREE.Group(), n = Math.round(h / .5), g = []; for (let i = 0; i < n; i++) g.push(B(w, .4, .22, 0, i / n * h + .25, 0)); const m = mesh(merge(g), 'brass', 'metal'); object.add(m); object.position.copy(d.pos); object.rotation.y = d.yaw || 0; object.updateMatrixWorld(true);
    const mv = G.physics.addMover({ object, colliders: [m], velocity: v3() }); let k = 0; return { object, gate: true, get open() { return k > .9; }, dispose() { G.physics.removeMover(mv); }, step(dt) { const want = G.game.phase === 'up' && broken.has(d.floor) ? 1 : 0, was = k; k = want > k ? Math.min(1, k + dt / 1.1) : Math.max(0, k - dt / .6); if (k === was) return; if (was === 0) { G.events.emit('gate:open', { id: d.floor }); G.audio.sfx?.('shutter', { pos: d.pos }); } object.position.y = d.pos.y + ease(k) * (h - .3); object.updateMatrixWorld(true); } };
  };

  // carpet: the last one you stood on is where you come back to
  S.carpet = d => { const [w, l] = d.size; return { step() { const P = G.player.pos; if (!playing() || !G.player.grounded || Math.abs(P.y - d.pos.y) > 1.2 || Math.abs(P.x - d.pos.x) > w / 2 || Math.abs(P.z - d.pos.z) > l / 2) return; const c = G.game.checkpoint.pos; if (c.distanceToSquared(d.pos) > .2) G.game.setCheckpoint(d.pos.clone(), G.game.phase === 'down' ? d.down ?? d.yaw + Math.PI : d.yaw); } }; };

  // stage: white tiles under a centrepiece. When that breaks and nobody stands on it, it tips on one edge into the floor below: the ramp for the way down.
  // def {pos (centre, floor level), size:[length x, depth z], hinge: +1|-1, floor}
  S.stage = d => {
    const [L, D] = d.size, th = .5, A = Math.asin(11 / L), object = new THREE.Group(), top = mesh(B(L, th, D, -d.hinge * L / 2, -th / 2, 0), 'tile', 'marble'), rim = mesh(merge([B(L, .12, .3, -d.hinge * L / 2, .02, D / 2 - .15), B(L, .12, .3, -d.hinge * L / 2, .02, -D / 2 + .15), B(.3, .12, D, -d.hinge * (L - .15), .02, 0)]), 'brass', 'metal'), under = mesh(B(L - .4, .3, D - .6, -d.hinge * L / 2, -th - .15, 0), 'wood');
    object.add(top, rim, under); object.position.set(d.pos.x + d.hinge * L / 2, d.pos.y, d.pos.z); object.updateMatrixWorld(true); const mv = G.physics.addMover({ object, colliders: [top, under], velocity: v3() }); let t = 0, k = 0;
    const set = () => { const a = k < .82 ? (k / .82) ** 2 : 1 - .035 * Math.sin((k - .82) / .18 * Math.PI); object.rotation.z = d.hinge * A * a; object.updateMatrixWorld(true); };
    const e = { object, stage: true, get down() { return k >= 1; }, dispose() { G.physics.removeMover(mv); }, step(dt) {
      if (k >= 1) return; if (k === 0) { if (G.game.phase === 'down' && !broken.has(d.floor)) { k = 1; set(); return; } if (!broken.has(d.floor)) return; const P = G.player.pos, on = Math.abs(P.x - d.pos.x) < L / 2 + 1.2 && Math.abs(P.z - d.pos.z) < D / 2 + 1.2 && Math.abs(P.y - d.pos.y) < 5; t = on ? Math.min(t, 1) : t + dt; if (t < 2.2) return; G.audio.sfx?.('groan', { pos: d.pos }); }
      const was = k; k = Math.min(1, k + dt / 1.5); set(); if (was < .82 && k >= .82) { G.cam.shake?.(.7, .6); const p = v3(d.pos.x - d.hinge * (L * Math.cos(A) - L / 2), d.pos.y - 11, d.pos.z); G.stock.blast?.({ pos: p, radius: 6, power: 16, source: 'stage' }); for (let i = -2; i <= 2; i++) G.fx.burst('dust', v3(p.x, p.y + .2, p.z + i * D / 5), { scale: 2 }); G.events.emit('stage:down', { floor: d.floor, pos: p }); }
    } }; return e;
  };

  // the teacup in its case. Reach it once the case is broken.
  S.cup = d => {
    const object = new THREE.Group(); object.position.copy(d.pos); const r = .34, pts = [[.12, 0], [.2, .02], [.28, .1], [.34, .3], [.36, .42], [.33, .42], [.3, .3], [.22, .1], [0, .07]].map(p => new THREE.Vector2(...p)), cup = mesh(merge([new THREE.LatheGeometry(pts, 22), new THREE.TorusGeometry(.12, .035, 7, 14).translate(r + .08, .24, 0), new THREE.LatheGeometry([[0, 0], [.3, .02], [.46, .07], [.44, .09], [.28, .05], [0, .04]].map(p => new THREE.Vector2(...p)), 22).translate(0, -.09, 0)]), 'china', 'glass'); cup.position.y = .14; object.add(cup); let t = 0, taken = false;
    return { object, get taken() { return taken; }, step(dt) { t += dt; const P = G.player.pos; if (taken || !playing() || G.game.phase !== 'up' || !broken.has(4)) return; if (Math.hypot(P.x - d.pos.x, P.z - d.pos.z) < 2.6 && Math.abs(P.y - d.pos.y) < 3) { taken = true; object.visible = false; G.game.setPhase('down'); if (G.player.cup.take) G.player.cup.take(); else G.events.emit('cup:take', { pos: d.pos }); } }, frame() { cup.rotation.y = t * .5; if (G.game.phase === 'down') object.visible = false; } };
  };

  // front doors: shut on the way up, thrown open to the morning on the way down. Walk out and it is over.
  S.frontdoor = d => {
    const object = new THREE.Group(), w = d.width / 2, leaf = s => { const o = new THREE.Group(); o.position.x = s * w; const m = mesh(merge([B(w, d.height, .22, -s * w / 2, d.height / 2, 0), ...[.22, .62].flatMap(k => [B(w * .7, d.height * .3, .3, -s * w / 2, d.height * (k + .12), 0)])]), 'wood'); const b = mesh(merge([B(.1, 1.1, .5, -s * (w - .5), 1.6, 0), B(w, .4, .27, -s * w / 2, .3, 0)]), 'brass', 'metal'); o.add(m, b); object.add(o); return { o, m }; }; const l = leaf(-1), r = leaf(1); object.position.copy(d.pos); object.updateMatrixWorld(true);
    const mvs = [l, r].map(q => G.physics.addMover({ object: q.o, colliders: [q.m], velocity: v3() })); let k = 0, done = false; return { object, dispose() { mvs.forEach(m => G.physics.removeMover(m)); }, step(dt) { const P = G.player.pos, near = G.game.phase === 'down' && P.y < 4 && Math.hypot(P.x - d.pos.x, P.z - d.pos.z) < 11; if (near || k > 0) { const was = k; k = Math.min(1, k + dt / 1.2); if (was === 0) { G.audio.sfx?.('doors', { pos: d.pos }); G.events.emit('gate:open', { id: 'front' }); } l.o.rotation.y = ease(k) * -1.75; r.o.rotation.y = ease(k) * 1.75; object.updateMatrixWorld(true); } if (!done && playing() && G.game.phase === 'down' && P.z > d.pos.z + 6.5) { done = true; if (G.chars.story?.home) G.chars.story.home(); else G.game.finish(); } } };
  };

  // last-resort help, only for someone who lingers. def {pos, radius, delay, action, text, until}
  S.hint = d => { let t = 0, done = false; const off = G.events.on(d.until, e => { if (!d.filter || d.filter(e)) done = true; }); return { dispose: off, step(dt) { if (done || !playing()) return; const P = G.player.pos; if (Math.abs(P.y - d.pos.y) < 4 && Math.hypot(P.x - d.pos.x, P.z - d.pos.z) < d.radius) t += dt; if (t > (d.delay || 7)) { done = true; G.ui.prompt?.(d.action, d.text); } } }; };
}
