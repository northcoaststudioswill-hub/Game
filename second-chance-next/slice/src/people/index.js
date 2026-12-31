/* PEOPLE: bodies, faces, hands, clothes and how they move. Owner: character artist and animator.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
     people.makeFigure(spec, id)        a Figure, not yet anywhere. spec is the "spec" of a content/cast file:
                                          { height, build, coat, hat, scarf, mark, stance, tone, ... } The artist may add to it; nobody else reads it
     people.make(castId, layer, at)     the usual way: makes the cast's figure, puts it in a layer ('tonight') at a mark's name or [x,y,z,yaw], keeps it moving
     people.addPose(name, { channel: number })   a still pose from data. content/poses/<name>.json does the same. The channels are in poses.js
     people.get(id), people.all(), people.remove(id), people.clear(layer)
   A Figure is
     f.root           THREE.Group whose origin is on the ground between the feet, facing +z at yaw 0
     f.mover          the Mover that places it (x y z yaw). Set those, or f.place(x, y, z, yaw) to jump
     f.height, f.spec, f.id
     f.pose(name, { over: seconds, hold: seconds, then: name })   'idle' 'walk' 'run' ... People.POSES lists them. An unknown name is an error
     f.speed          metres a second over the ground: feet keep step with it. The owner of the body (player, fight, a routine) sets it
     f.lookAt(target | null)            { x, y, z } or another Figure: eyes first, then head, then chest. null looks ahead
     f.hands(name)    'still' 'work' 'cup' 'pockets' 'open' 'point' 'watch' 'umbrella' 'none'. Still is fear
     f.speak(level 0..1 | null)         the mouth. Talk calls it every step while a line is being said
     f.freeze(on)     stops dead, mid-gesture: that minute. He becomes one still shape, cheap to draw; hang things on him first
     f.silhouette(on) the whole figure flat black. Everybody a player must tell apart has to be recognisable like this
     f.joint(name)    'hips' 'chest' 'head' 'handL' 'handR' 'footL' 'footR': an Object3D to hang something on
     f.dispose()
   Dez (id "dez"): his root has userData.noReflection = true and the layer bit NO_MIRROR. Always. Whatever is hung on him gets it as well (f.hang(joint, object)).
   Also people.overlap(a, b)  0..1, how much of two outlines is shared at the same height. The test holds every "key" person in the cast under 0.86
   Emits: people.step(figure, 'walk' | 'run')    a foot comes down. The sound department listens
   Saves nothing: whoever places a person places them again.
   TODAY: capsules on eleven joints. The poses above are the names to keep. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { POSES, HANDS, CH, NCH, addPose } from './poses.js';
import { overlap } from './outline.js';
import { Mover } from '../core/game.js';

const BUILDS = { square: [0.23, 0.165, 1], heavy: [0.25, 0.25, 1.05], thin: [0.17, 0.12, 0.9], wide: [0.31, 0.2, 1.15], slim: [0.18, 0.13, 0.85] };
export function install(game) {
  const { render, layers, bus } = game, list = new Map(); let black = null;
  function makeFigure(spec, id = 'someone', castId = id) {
    const H = spec.height || 1.75, k = H / 1.8, B = BUILDS[spec.build || 'square'], root = new THREE.Group(), cloth = render.mat({ kind: 'cloth', tone: spec.tone ?? 0.62 }), dark = render.mat({ kind: 'cloth', tone: (spec.tone ?? 0.5) * 0.4 }), skin = render.mat({ kind: 'skin' }), shoe = render.mat({ kind: 'leather' });
    const J = {}, g = (n, p, x, y, z) => { const o = J[n] = new THREE.Group(); o.position.set(x * k, y * k, z * k); p.add(o); return o; }, m = (p, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x * k, y * k, z * k); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, cap = (r, l) => new THREE.CapsuleGeometry(r * k, l * k, 3, 10);
    const hips = g('hips', root, 0, 0.94, 0), chest = g('chest', hips, 0, 0.12, 0), head = g('head', chest, 0, 0.53, 0.01), [sw, sd, lw] = B;
    m(chest, cap(sw * 0.72, 0.34), cloth, 0, 0.24, 0).scale.z = sd / sw * 1.25; m(chest, cap(sw * 0.4, sw * 1.05), cloth, 0, 0.42, 0).rotation.z = Math.PI / 2; m(hips, cap(sw * 0.66, 0.1), spec.coat === 'long' || spec.coat === 'tail' ? cloth : dark, 0, 0.02, 0).scale.z = sd / sw * 1.25;
    const skull = m(head, new THREE.SphereGeometry(0.105 * k, 16, 12), skin, 0, 0.12, 0); skull.scale.set(0.86, 1.16, 1); m(head, cap(0.045, 0.06), skin, 0, -0.02, 0);
    const hairM = render.mat({ kind: 'felt', tone: 0.1 }); if (!spec.hat || spec.hat === 'none') m(head, new THREE.SphereGeometry(0.11 * k, 14, 10, 0, 7, 0, 1.6), hairM, 0, 0.135, -0.012);
    if (spec.hat === 'bowler') { m(head, new THREE.SphereGeometry(0.115 * k, 14, 10, 0, 7, 0, 1.57), hairM, 0, 0.18, 0); m(head, new THREE.CylinderGeometry(0.175 * k, 0.175 * k, 0.015 * k, 20), hairM, 0, 0.185, 0); } if (spec.hat === 'cap') { m(head, new THREE.CylinderGeometry(0.15 * k, 0.12 * k, 0.07 * k, 14), hairM, 0, 0.215, 0.02); m(head, new THREE.BoxGeometry(0.16 * k, 0.015 * k, 0.1 * k), hairM, 0, 0.185, 0.14); }
    const skirt = (len, flare) => { const c = m(hips, new THREE.CylinderGeometry(sw * 0.72 * k, sw * flare * k, len * k, 14, 1, true), render.mat({ kind: 'cloth', tone: spec.tone ?? 0.62, double: true }), 0, -len / 2 + 0.06, 0); c.scale.z = sd / sw * 1.3; }; if (spec.coat === 'long') skirt(0.62, 1.15); if (spec.coat === 'tail') skirt(0.78, 0.95); if (spec.coat === 'short') skirt(0.2, 0.9); if (spec.coat === 'cape') { skirt(0.72, 1.35); const c = m(chest, new THREE.CylinderGeometry(sw * 0.45 * k, sw * 1.5 * k, 0.5 * k, 16, 1, true), render.mat({ kind: 'cloth', tone: spec.tone ?? 0.2, double: true }), 0, 0.26, 0); c.scale.z = 0.8; } if (spec.coat === 'red') { const c = m(hips, new THREE.CylinderGeometry(sw * 0.8 * k, sw * 1.35 * k, 0.78 * k, 16, 1, true), render.mat({ kind: 'cloth', color: '#b00d18', keep: 'coat', double: true }), 0, -0.3, 0); c.scale.z = 0.8; m(chest, cap(sw * 0.78, 0.34), render.mat({ kind: 'cloth', color: '#b00d18', keep: 'coat' }), 0, 0.24, 0.005).scale.z = sd / sw * 1.35; } if (spec.coat === 'apron') m(hips, new THREE.BoxGeometry(sw * 1.7 * k, 0.72 * k, 0.02 * k), render.mat({ kind: 'cloth', tone: 0.8 }), 0, -0.12, sd * 1.05);
    for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
      const a = g('arm' + S, chest, s * (sw + 0.02), 0.42, 0), e = g('fore' + S, a, 0, -0.29, 0), h = g('hand' + S, e, 0, -0.27, 0); m(a, cap(0.055 * lw, 0.2), cloth, 0, -0.14, 0); m(e, cap(0.047 * lw, 0.18), cloth, 0, -0.12, 0); m(h, new THREE.SphereGeometry(0.052 * k, 10, 8), spec.mark && S === 'L' ? render.mat({ kind: 'skin', color: '#ff8a1e', keep: 'mark', glow: 2.2 }) : skin, 0, -0.03, 0);
      const t = g('thigh' + S, hips, s * sw * 0.42, -0.03, 0), c = g('shin' + S, t, 0, -0.44, 0), f = g('foot' + S, c, 0, -0.42, 0); m(t, cap(0.078 * lw, 0.28), dark, 0, -0.21, 0); m(c, cap(0.06 * lw, 0.28), dark, 0, -0.2, 0); m(f, new THREE.BoxGeometry(0.095 * k, 0.08 * k, 0.26 * k), shoe, 0, -0.01, 0.05);
    }
    if (spec.scarf) { const red = render.mat({ kind: 'cloth', color: '#e8380c', keep: 'scarf' }), w = m(chest, new THREE.TorusGeometry(0.1 * k, 0.045 * k, 8, 18), red, 0, 0.5, 0); w.rotation.x = Math.PI / 2; const t = m(chest, new THREE.BoxGeometry(0.13 * k, 0.62 * k, 0.025 * k), red, 0.05, 0.2, -sd * 1.05 - 0.02); t.rotation.x = 0.06; }
    if (spec.hat === 'umbrella' || spec.umbrella) { const u = m(J.handR, new THREE.ConeGeometry(0.55 * k, 0.24 * k, 10, 1, true), render.mat({ kind: 'cloth', tone: 0.1, double: true }), 0, 0.62, 0.1); u.name = "umbrella"; }
    const cur = new Float32Array(NCH), want = new Float32Array(NCH), F = { id, root, spec, height: H, mover: new Mover(), speed: 0, phase: 0, t: game.rng('people.' + id).range(0, 6), frozen: false, layer: null }; let name = 'idle', hold = 0, then = null, rate = 10, hand = 'none', eye = null, mouth = 0, hy = 0, hx = 0, last = 0, solid = null; const orig = new Map();
    Object.assign(F, {
      get poseName() { return name; }, pose(n, o) { if (!POSES[n]) throw new Error(`no pose "${n}". There are: ${Object.keys(POSES).join(' ')}`); if (n === name && !(o && o.hold)) return; name = n; hold = o && o.hold || 0; then = o && o.then || null; rate = 3 / (o && o.over || 0.28); },
      hands(n) { if (!HANDS[n]) throw new Error(`no hands "${n}". There are: ${Object.keys(HANDS).join(' ')}`); hand = n; }, get handsName() { return hand; }, lookAt(t) { eye = t && t.mover ? t.mover : t; }, speak(v) { mouth = v || 0; }, freeze(on) { F.frozen = on; if (on && !solid) { solid = cast(); root.add(solid); hips.visible = false; } else if (!on && solid) { solid.traverse(o => o.geometry && o.geometry.dispose()); solid.removeFromParent(); solid = null; hips.visible = true; } if (root.userData.noReflection) layers.bit(root, 'NO_MIRROR'); },
      place(x, y, z, yaw) { F.mover.place(x, y, z, yaw); root.position.set(x, y, z); root.rotation.y = F.mover.yaw; }, joint: n => { if (!J[n]) throw new Error('no joint ' + n); return J[n]; }, hang(n, o) { F.joint(n).add(o); if (root.userData.noReflection) layers.bit(root, 'NO_MIRROR'); return o; },
      silhouette(on) { black ??= render.mat({ kind: 'flat', tone: 0 }); root.traverse(o => { if (!o.isMesh) return; if (on && !orig.has(o)) { orig.set(o, o.material); o.material = black; } else if (!on && orig.has(o)) { o.material = orig.get(o); orig.delete(o); } }); },
      dispose() { game.untrack(F.mover); root.removeFromParent(); root.traverse(o => o.geometry && o.geometry.dispose()); },
      /* one step of life. w is world time, so everybody hangs when the rain does */
      live(w) {
        if (F.frozen) return; F.t += w; F.phase += F.speed * w * (name === 'climb' ? 5 : name === 'run' ? 2.35 : 3.1) / k; if (hold > 0 && (hold -= w) <= 0) { name = then || 'idle'; then = null; rate = 9; }
        want.fill(0); POSES[name](want, F.t, F); if (hand !== 'none' && (name === 'idle' || name === 'still' || name === 'sit' || name === 'lean')) HANDS[hand](want, F.t); const q = 1 - Math.exp(-rate * w); for (let i = 0; i < NCH; i++) cur[i] += (want[i] - cur[i]) * q;
        let ty = 0, tx = 0; if (eye) { const M = F.mover, dx = eye.x - M.x, dz = eye.z - M.z; let a = Math.atan2(dx, dz) - M.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 2.1) { ty = Math.max(-1.2, Math.min(1.2, a)); tx = Math.max(-0.5, Math.min(0.6, -((eye.y || 0) + (eye.eyes ?? 1.62) - (M.y + H * 0.93)) / Math.max(0.6, Math.hypot(dx, dz)))); } } const e = 1 - Math.exp(-6 * w); hy += (ty - hy) * e; hx += (tx - hx) * e; put();
        const s = Math.sin(F.phase) > 0 ? 1 : -1; if (s !== last && F.speed > 0.4 && (name === 'walk' || name === 'run')) bus.emit('people.step', F, name); last = s;
      }
    });
    /* somebody who does not move is one shape for each of his materials, not sixteen pieces */
    function cast() {
      root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), bins = new Map(), out = new THREE.Group(), M = new THREE.Matrix4(); hips.traverse(o => { if (o.isMesh) { const g = o.geometry.clone().applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld)); if (!bins.has(o.material)) bins.set(o.material, []); bins.get(o.material).push(g); } });
      for (const [mat, list] of bins) { const o = new THREE.Mesh(mergeGeometries(list), mat); for (const g of list) g.dispose(); o.castShadow = o.receiveShadow = true; out.add(o); } return out;
    }
    function put() {
      const c = cur; hips.position.y = (0.94 + c[CH.hipY]) * k; hips.rotation.set(c[CH.hipRX], c[CH.hipRY], c[CH.roll]); chest.rotation.set(c[CH.spineX], c[CH.spineY] + hy * 0.25, 0); head.rotation.set(c[CH.headX] + hx - c[CH.spineX] * 0.6 + mouth * 0.05, c[CH.headY] + hy * 0.7 - c[CH.spineY] * 0.8, 0);
      J.armL.rotation.set(-c[CH.sLX], 0, c[CH.sLZ]); J.armR.rotation.set(-c[CH.sRX], 0, -c[CH.sRZ]); J.foreL.rotation.x = -c[CH.eL]; J.foreR.rotation.x = -c[CH.eR]; J.thighL.rotation.set(-c[CH.tL], 0, c[CH.tLZ]); J.thighR.rotation.set(-c[CH.tR], 0, -c[CH.tRZ]); J.shinL.rotation.x = c[CH.kL]; J.shinR.rotation.x = c[CH.kR]; J.footL.rotation.x = -c[CH.kL] * 0.5 + c[CH.tL] * 0.5; J.footR.rotation.x = -c[CH.kR] * 0.5 + c[CH.tR] * 0.5;
    }
    F.live(1); F.t = 0; cur.set(want); put(); if (castId === 'dez') { root.userData.noReflection = true; layers.bit(root, 'NO_MIRROR'); } root.name = 'figure ' + id; return F;
  }
  for (const n in game.content.poses || {}) addPose(n, game.content.poses[n]);
  const P = {
    makeFigure, addPose, hasPose: n => !!POSES[n], get POSES() { return Object.keys(POSES); }, HANDS: Object.keys(HANDS), overlap: (a, b) => overlap(a, b),
    make(castId, layer = 'tonight', at = null, id = castId) { if (list.has(id)) P.remove(id); const f = makeFigure(game.data.cast(castId).spec, id, castId); f.layer = layer; layers.groups[layer].add(f.root); game.track(f.mover, f.root); list.set(id, f); if (at) { const m = typeof at === 'string' ? game.world.mark(at) : { x: at[0], y: at[1], z: at[2], yaw: at[3] || 0 }; const y = game.world.ground(m.x, m.z, m.y); f.place(m.x, y > -1e3 ? y : m.y, m.z, m.yaw); } return f; },
    get: id => list.get(id) || null, all: () => [...list.values()], remove(id) { const f = list.get(id); if (f) { f.dispose(); list.delete(id); } }, clear(layer) { for (const f of P.all()) if (!layer || f.layer === layer) P.remove(f.id); },
    fixed(dt, w) { for (const f of list.values()) f.live(f.id === 'dez' ? dt : w); }, reset() { P.clear(); }
  };
  game.rules.effect('pose', ['?', '?'], (who, n) => { const f = P.get(who); if (f) f.pose(n); }); game.rules.effect('hands', ['?', '?'], (who, n) => { const f = P.get(who); if (f) f.hands(n); }); game.rules.effect('put', ['?', 'marks'], (who, m) => { const f = P.get(who) || P.make(who), k = game.world.mark(m); f.place(k.x, k.y, k.z, k.yaw); }); game.rules.effect('away', ['?'], who => P.remove(who));
  return P;
}
