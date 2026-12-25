// ---------------------------------------------------------------- how they hold theirs
// A man with a gun used to stick both arms out in front of him and light up peach from end to end. Now it's in his shoulder:
//   aiming    butt in, other hand under the barrel, one eye down it, the shoulder it's in turned away from her
//   the shot  goes into the shoulder; the barrel rides up and comes back down
//   warning   the coils go from dull to red as it charges and white for the last quarter second (16h). The rest of the gun stays a gun
const RIFLE = { up: 12, down: 6, out: .25, inn: .07, drop: .05, fore: .3, under: .05, kick: 8, ride: .16, after: .4 }; window.RIFLE = RIFLE;
const _kf = [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()), _kq = [0, 1].map(() => new THREE.Quaternion()), _km = new THREE.Matrix4(), COIL = [0x7a1c10, 0xff3018, 0xffe8dc].map(c => new THREE.Color(c));
const rifled = e => e.h && e.T.weapon === 'gun' && !e.T.net && !e.gunOff && !e.disarmed && e.h.hand;
// how loud the warning is on him. A bar or a maul heats, red, and never so far that it's only a shape; a gun hardly does
function foeGlow(e, tele) { const h = e.h; h.visorMat.emissive.setHex(tele > 0 ? 0xff2008 : e.T.visor); h.visorMat.emissiveIntensity = .3 + tele * .9 + (tele > .7 ? Math.abs(Math.sin(G.t * 30)) * .6 : 0); h.weaponMat.emissiveIntensity = tele * (e.T.weapon === 'gun' ? .12 : 1.1);
  if (e.laser) { const c = e.laser.material.color; if (e.state === 'aim' && e.lkOn) c.copy(COIL[2]); else c.lerpColors(COIL[0], COIL[1], tele); } }
// after he's posed (38): the gun goes to his shoulder and his arms go with it
function rifleArms(e, dt) { if (!rifled(e)) { e.gw = 0; return; } const shot = e.recShot && e.state === 'idle' && e.rec < RIFLE.after, on = e.alive && (e.state === 'aim' || shot); e.gw = damp(e.gw || 0, on ? 1 : 0, on ? RIFLE.up : RIFLE.down, dt); const w = e.gw; if (w < .01 || !e.alive || e.state !== 'aim' && e.state !== 'idle') { if (e.state !== 'idle') e.gw = 0; return; }
  const h = e.h, s = h.scale || 1, P = h.parts, [S, D, T, X, N, L] = _kf, k = shot ? Math.exp(-e.rec * RIFLE.kick) : 0, at = e.lk || player; h.root.updateMatrixWorld(true); P.rArm.getWorldPosition(S);
  if (e.state === 'aim' || !e.gAt) { e.gAt = e.gAt || new THREE.Vector3(); e.gAt.set(at.x, e.lk ? e.lk.y : 1.15 + (player.fy || 0), at.z); } D.subVectors(e.gAt, S).normalize(); D.y = clamp(D.y, -.6, .6) + RIFLE.ride * k; D.normalize(); N.set(0, 1, 0); X.crossVectors(N, D).normalize(); N.crossVectors(D, X); // X: toward his left
  T.copy(S).addScaledVector(D, (RIFLE.out - .07 * k) * s).addScaledVector(X, RIFLE.inn * s).addScaledVector(N, -RIFLE.drop * s); armTo(h, 'r', T, w);
  { const W = P.rWrist; W.updateWorldMatrix(true, false); _kq[0].setFromRotationMatrix(_km.makeBasis(X, N, D)).multiply(_kq[1].copy(h.hand.quaternion).invert()); _kq[0].premultiply(W.parent.getWorldQuaternion(_kq[1]).invert()); W.quaternion.slerp(_kq[0], w); W.updateMatrixWorld(true); }
  h.hand.getWorldPosition(T); h.hand.getWorldDirection(D); T.addScaledVector(D, RIFLE.fore * s).addScaledVector(N, -RIFLE.under * s); armTo(h, 'l', T, w);
  h.hand.getWorldPosition(T).addScaledVector(D, (e.laser ? .71 : .48) * s); (e.muz = e.muz || new THREE.Vector3()).copy(T); e.muzT = G.t; if (e.aimLine && e.aimLine.visible) { const a = e.aimLine.geometry.attributes.position; a.setXYZ(0, T.x, T.y, T.z); a.needsUpdate = true; } } // the line starts where the barrel ends
