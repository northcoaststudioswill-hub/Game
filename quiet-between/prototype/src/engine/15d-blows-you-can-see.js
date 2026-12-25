// ---------------------------------------------------------------- blows you can see
// What used to be drawn: a flat crescent lying in the air near her, a round glare over the man's chest, and his whole suit
// gone white for a tenth of a second: between them they hid the hit. Now the trail is the path the fist, boot, elbow or bar
// really took, the flash is small and sits on the point of contact with a few hard lines out of it, and his suit only warms.
const TRAIL_N = 9, TRAILS = [];
function trailNew() { const g = new THREE.BufferGeometry(), pos = new Float32Array(TRAIL_N * 6), col = new Float32Array(TRAIL_N * 8), ix = []; for (let i = 0; i < TRAIL_N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 12; scene.add(m);
  const o = { m, pts: [], on: false, fade: 0, c: new THREE.Color(), who: null }; TRAILS.push(o); return o; }
// joint that leads, how wide the streak is at the front (metres), colour
const TRAIL_OF = { jab: ['lWrist', .07, 0xffe2b0], cross: ['rWrist', .09, 0xffe2b0], hook: ['lWrist', .11, 0xffd890], bodyhook: ['lWrist', .11, 0xffd890], elbow: ['rFore', .11, 0xffd890], lowkick: ['rAnkle', .13, 0xffd890],
  teep: ['rAnkle', .13, 0xffc070], roundhouse: ['rAnkle', .18, 0xffb060], knee: ['rKnee', .14, 0xffc070], heavy: ['rWrist', .18, 0xffa050], headbutt: ['head', .16, 0xffc070], counter: ['rWrist', .13, 0xffc070], flykick: ['rAnkle', .2, 0xffb060] };
const _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3();
function trailPush(o, tip) { const p = o.pts.length >= TRAIL_N ? o.pts.shift() : new THREE.Vector3(); p.copy(tip); o.pts.push(p); }
// a streak that always turns its flat side to the lens, thin at the tail, so a straight punch leaves one as well as a hook
function trailDraw(o) { const n = o.pts.length, P = o.m.geometry.attributes.position, C = o.m.geometry.attributes.color; o.m.visible = n > 1 && o.fade > .02; if (!o.m.visible) return;
  for (let i = 0; i < TRAIL_N; i++) { const u = i / (TRAIL_N - 1) * (n - 1), j = Math.min(n - 2, Math.floor(u)), f = u - j, A = o.pts[j], B = o.pts[j + 1], k = i / (TRAIL_N - 1), w = o.w * (.15 + .85 * k) * .5, a = o.fade * k * .9;
    _ta.copy(A).lerp(B, f); _tb.subVectors(B, A); _tc.subVectors(camera.position, _ta).cross(_tb); const L = _tc.length(); if (L > 1e-5) _tc.multiplyScalar(w / L);
    P.setXYZ(i * 2, _ta.x + _tc.x, _ta.y + _tc.y, _ta.z + _tc.z); P.setXYZ(i * 2 + 1, _ta.x - _tc.x, _ta.y - _tc.y, _ta.z - _tc.z); C.setXYZW(i * 2, o.c.r * 1.5, o.c.g * 1.5, o.c.b * 1.5, a); C.setXYZW(i * 2 + 1, o.c.r * 1.5, o.c.g * 1.5, o.c.b * 1.5, a); }
  P.needsUpdate = C.needsUpdate = true; }
// hers: read off her body after it's posed, from the start of the out-stroke to a little past contact
function strikeTrail(p) { const D = TRAIL_OF[p.state], A = ACTIONS[p.state]; let o = p.trail; if (!o) o = p.trail = trailNew();
  const live = D && A && p.st > A.hit * .15 && p.st < A.hit + (ZG.on ? .14 : .07); if (live) { const k = p.state + (p.strikeN || 0); if (o.key !== k || o.fade <= 0) { o.key = k; o.pts.length = 0; o.c.set(D[2]); o.w = D[1]; } const t = p.h.parts[D[0]]; if (D[0] === 'bar' ? barTip(p, _ta) : t) { if (t) t.getWorldPosition(_ta); trailPush(o, _ta); o.fade = 1; } }
  else if (o.fade > 0) { o.fade = Math.max(0, o.fade - .09); if (o.pts.length > 2) o.pts.shift(); } else if (!o.m.visible) return; trailDraw(o); }
// theirs: the swing of whatever's in his hand, hot, so a miss can be seen going by
function swingTrail(e) { const live = e.alive && e.state === 'strike' && e.st < .24 && e.h.hand; let o = e.trail; if (!o && !live) return; if (!o) { o = TRAILS.find(t => t !== player.trail && (!t.who || !t.who.alive) && !t.fade) || trailNew(); o.who = e; e.trail = o; o.c.set(0xff5a30); o.w = .16; o.pts.length = 0; }
  if (live) { if (e.st < .03) o.pts.length = 0; e.h.hand.updateWorldMatrix(true, false); const L = e.disarmed || !e.T.weapon || e.T.weapon === 'gun' ? .12 : e.T.weapon === 'maul' ? 1.05 : .75; _ta.set(0, 0, L).applyMatrix4(e.h.hand.matrixWorld); trailPush(o, _ta); o.fade = 1; trailDraw(o); }
  else if (o.fade > 0) { o.fade = Math.max(0, o.fade - .12); if (o.pts.length > 2) o.pts.shift(); trailDraw(o); } }
// ---- the point of contact
const BURSTS = [], BURST_GEO = (() => { const p = [], n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (i % 2) * .22, r0 = .1, r1 = i % 3 === 0 ? 1 : i % 2 ? .55 : .76, w = .035, c = Math.cos(a), s = Math.sin(a); p.push(c * r0 - s * w, s * r0 + c * w, 0, c * r0 + s * w, s * r0 - c * w, 0, c * r1, s * r1, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); return g; })();
function burst(x, y, z, k, col = 0xffe0a0) { const o = BURSTS.find(b => !b.on) || (() => { const m = new THREE.Mesh(BURST_GEO, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false })); m.renderOrder = 14; scene.add(m); const b = { m, on: false }; BURSTS.push(b); return b; })();
  o.on = true; o.t = 0; o.k = k; o.r = rnd(0, 6.28); o.m.visible = true; o.m.position.set(x, y, z); o.m.scale.setScalar(.12); o.m.quaternion.copy(camera.quaternion); o.m.material.opacity = 1; o.m.material.color.set(col).multiplyScalar(1.5); }
function burstTick(rdt) { for (const o of BURSTS) if (o.on) { o.t += rdt; const u = o.t / (.09 + .06 * o.k); if (u >= 1) { o.on = false; o.m.visible = false; continue; } const g = 1 - (1 - u) * (1 - u); o.m.quaternion.copy(camera.quaternion); o.m.rotateZ(o.r); o.m.scale.setScalar((.12 + .42 * g) * (.6 + o.k)); o.m.material.opacity = 1 - u * u; } }
// where her blow met him: the end of the limb that threw it, pulled onto the front of him
function contactPoint(e, from) { if (ZG.on) { const S = e.T.scale || 1, D = TRAIL_OF[from]; _ta.set(e.x, (e.y || 0) + S, e.z); _tb.set(player.x, player.fy + 1, player.z).sub(_ta); _ta.addScaledVector(_tb, Math.min(.5, .3 * S / (_tb.length() || 1))); /* no up or down out here: the near side of him */ if (D && player.h.parts[D[0]]) { player.h.parts[D[0]].getWorldPosition(_tb); if (_tb.distanceTo(_ta) < .7) _ta.lerp(_tb, .5); } return _ta; }
 const D = TRAIL_OF[from], M = KIN[player.state] === from ? TRAIL_OF[player.state] : D, sc = e.T.scale || 1, y = { lowkick: .5, bodyhook: 1.08, teep: 1.05, roundhouse: 1.12, knee: 1.05, heavy: 1.5 }[from] ?? 1.45, dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz) || 1; _ta.set(e.x + dx / d * .2 * sc, (e.y || 0) + y * sc, e.z + dz / d * .2 * sc);
  if (M && player.h.parts[M[0]]) { player.h.parts[M[0]].getWorldPosition(_tb); if (_tb.distanceTo(_ta) < .55) _ta.lerp(_tb, .5); } return _ta; }
