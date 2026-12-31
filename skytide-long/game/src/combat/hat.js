// WHAT THE HERMIT WANTS (Esme): a house. He is too big for every shell, and Tolly sits under a bell that is too big for him: they are the same person.
// So he does not kill anybody. At the last hit he plucks the little bell off Tolly's head and TRIES IT ON. It sits on his eye like a hat. Too small. He flicks it away over his shoulder,
// Tolly is back where he started, and the bell lands on his head: tock. Whoever has just been treated like that wants to go again at once.
import * as THREE from 'three';
const clamp = THREE.MathUtils.clamp, ease = k => k * k * (3 - 2 * k), V = () => new THREE.Vector3();
export const TIME = { grab: .06, up: .3, admire: .5, flick: .24, land: .5 };
export function createHat(G, E, rig) {
  const hat = new THREE.Group(); hat.name = 'hat'; hat.visible = false; G.scene.add(hat); let own = null, copy = null, on = '', t = 0, spin = 0, again = 0; const from = V(), eye = V(), a = V(), b = V(), q = new THREE.Quaternion();
  // Tolly's own bell is only hidden while the other one is about; it is the same metal, whatever finish he wears
  const bell = () => own ??= (G.chars.tolly?.root || G.scene.getObjectByName('tolly'))?.children[0]?.children[0]?.children[1] || null;
  const bare = v => { if (G.chars.tolly) G.chars.tolly.bare = v ? 1 : 0; };
  const take = () => { const o = bell(); if (copy) hat.remove(copy); copy = o ? o.clone(true) : null; if (copy) { copy.position.set(0, 0, 0); copy.rotation.set(0, 0, 0); copy.scale.setScalar(1); copy.visible = true; hat.add(copy); } }, plain = () => copy?.traverse(o => { const u = o.material?.userData?.u; if (u?.uFlash) u.uFlash.value = 0; });
  const eyeTop = v => { if (rig.eyeTop?.(v)) return v; return v.copy(E.base).add(a.set(1.6, 7, 4.8).applyAxisAngle(b.set(0, 1, 0), E.yaw || 0)); };
  // the lens stands where no pillar is: the first free place on a half circle in front of him
  const free = (p, dist, h, y0) => { for (const o of [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) { const y = y0 + o; a.set(p.x - Math.sin(y) * dist, p.y + h, p.z - Math.cos(y) * dist); b.copy(p).sub(a); const l = b.length(); if (!G.physics.raycast(a, b.divideScalar(l), l - 1.6)) return y; } return y0; };
  const A = {
    get on() { return !!on; }, get trying() { return on === 'on' ? clamp(t / .2, 0, 1) : on === 'flick' ? clamp(1 - t / .2, 0, 1) : 0; }, get step() { return on; },
    // the last hit has fallen
    lose() { on = 'grab'; t = 0; from.copy(G.player.pos).y += .55; take(); const P = G.player.pos; a.copy(E.base).sub(P); const y = free(from, 6, 1.6, Math.atan2(a.x, a.z)); G.cam?.focus?.({ pos: from.clone(), dist: 6, height: 1.6, time: TIME.grab + .05, yaw: y, ease: 12 }); G.events.emit('boss:hat', { step: 'grab', pos: from.clone() }); },
    // up again: the bell is still in the air
    land() { if (!copy || !on) return; on = 'land'; t = 0; bare(true); hat.visible = true; const P = G.player; G.cam?.focus?.({ pos: a.copy(P.pos).setY(P.pos.y + 1.1).clone(), dist: 4.4, height: .1, time: .5, yaw: P.yaw ?? 0, ease: 30 }); },   /* close, low, from behind him: something small comes towards us and grows */
    stop() { on = ''; hat.visible = false; bare(false); },
    frame(dt, real) {
      if (!on) return; plain(); const d = G.game.state === 'paused' ? 0 : real; t += d; const P = G.player;
      if (on === 'grab') { if (t < TIME.grab) return; on = 'up'; t = 0; bare(true); hat.visible = true; from.copy(P.pos).y += .5; const fy = eyeTop(eye); G.cam?.focus?.({ pos: a.copy(fy).setY(fy.y - .6).clone(), dist: 9.5, height: 1.2, time: TIME.up + TIME.admire + TIME.flick, yaw: free(from.copy(fy), 9.5, 1.2, (E.yaw || 0) + Math.PI), ease: 12 }); from.copy(P.pos).y += .5; G.audio.sfx?.('zip', { pos: from }); G.events.emit('boss:hat', { step: 'up', pos: from.clone() }); }
      if (on === 'up') { const k = Math.min(1, t / TIME.up); eyeTop(eye); hat.position.lerpVectors(from, eye, ease(k)); hat.position.y += Math.sin(k * Math.PI) * 2.2; hat.rotation.set(0, k * 9, Math.sin(k * 7) * .4 * (1 - k)); hat.scale.setScalar(1 + .3 * k); if (k === 1) { on = 'on'; t = 0; G.events.emit('boss:hat', { step: 'on', pos: eye.clone() }); G.audio.sfx?.('clank', { pos: eye }); } }
      else if (on === 'on') { eyeTop(eye); const w = Math.sin(t * 9) * Math.exp(-t * 3.5); hat.position.copy(eye).y -= .12 - Math.max(0, .15 - t) * 1.5; hat.rotation.set(-.12 + w * .2, (E.yaw || 0) + Math.sin(t * 5) * .35, .16 + w * .25); hat.scale.setScalar(1.3); if (t > TIME.admire) { on = 'flick'; t = 0; from.copy(hat.position); a.set(-Math.sin(E.yaw || 0), 0, -Math.cos(E.yaw || 0)); b.copy(a); G.events.emit('boss:hat', { step: 'flick', pos: from.clone() }); G.audio.sfx?.('swish', { pos: from }); } }
      else if (on === 'flick') { hat.position.copy(from).addScaledVector(b, t * 16); hat.position.y += t * 17 - 12 * t * t; hat.rotation.x -= d * 16; hat.scale.setScalar(1.3); }
      else if (on === 'land') { const I = G.input; if (Math.hypot(I.move.x, I.move.y) > .2 || I.jump.pressed || I.throw.pressed) G.cam?.release?.();   /* whoever wants to go, goes */ const k = Math.min(1, t / TIME.land); a.copy(P.pos); b.copy(E.base).sub(P.pos).setY(0).normalize(); hat.position.set(a.x, a.y + .33 + Math.sin((1 - k) * 1.9) * 4.2, a.z).addScaledVector(b, (1 - k) * 15); hat.rotation.set((1 - k) * 7, P.yaw || 0, (1 - k) * 2); hat.scale.setScalar(1); if (k === 1) { A.stop(); G.events.emit('boss:hat', { step: 'land', pos: P.pos.clone() }); G.audio.sfx?.('clank', { pos: P.pos }); G.fx.burst?.('dust', P.pos, { n: 8 }); G.cam?.shake?.(.12, .12); } }
    },
    dispose() { A.stop(); G.scene.remove(hat); },
  };
  return A;
}
