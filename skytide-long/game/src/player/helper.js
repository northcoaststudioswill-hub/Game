// WHEN IT GOES WRONG (Hana). A slip that does not kill used to cost the whole climb: forty metres below, alive, and no way to tell where on.
//   Whoever stands far below a post he has already rung sees a big air bubble rise beside him: step in, and he stands at that post again. Walk away, and it pops.
//   Whoever fails again and again between the same two posts finds a golden one that carries him on to the next, never past a fight that is not won.
//   IT TAKES NOBODY WHO IS RUNNING AND HAS NOT JUST FAILED (31 December, after guest 2: "it took me in the middle of a run"). It comes after a real fall, or when he stands still, or runs about in one spot and searches; never in his way but beside it;
//   and it takes only who WANTS to: stands in it for a quarter of a second, leaps into it, or has turned towards it and runs straight in. Whoever passes through goes on. The first time in a save it says what it is.
//   events: help {step 'show' | 'take' | 'pop', gold, pos}
import * as THREE from 'three';
const DROP = 12, WAIT = .9, STAY = 14, REST = 9, FAILS = 4, R = 1.35, FELL = 6, FRESH = 5, V = () => new THREE.Vector3();
// LOST IS LOST AT ONCE (Juno #301, #338). climbs: {x, z, r, y0, y1}: a stair of single stones. Whoever falls more than four metres under the last stone he stood on may be carried back onto it, half a second, costs nothing.
//   Falling is the player's own, so (Leader #692) this one is mild: only from the SECOND slip off the same stone within a minute, and only when he was on his way UP: he had jumped, and steers to a place at least as high, or nowhere. Never after a slam, never when he walked off or steers down. Assists: 'Catch me when I fall'. A place may bring its own (level.climbs)
const CLIMBS = { cathedral: [{ x: 0, z: -71, r: 16, y0: 9, y1: 63 }], wrecks: [{ x: 82, z: 0, r: 14, y0: 41, y1: 63 }] }, SLIP = 4, LAND = 4.4, LOSS = 10, MINUTE = 60;
export function createHelp(G, fell) {
  const pos = V(), to = V(), a = V(), DOWN = new THREE.Vector3(0, -1, 0), H = { on: false, gold: false, riding: 0, fails: 0, levelStart, levelEnd: clear, step, frame, get pos() { return pos; } }; let failT = -1e9, top = null, still = 0, inside = 0, wants = 0, leapt = 0, head0 = 0, tr = 0; const trail = [];
  const wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), heading = () => { const P = G.player; return P.speed > 2 ? Math.atan2(P.vel.x, P.vel.z) : P.yaw; };
  // what he is about, asked in every slice: has he just fallen, does he stand, does he run about in one spot?
  function mind(dt) {
    const P = G.player, q = P.pos, own = ['slam', 'zip', 'cine', 'swim'].includes(P.state); if (P.grounded) { if (top !== null && top - q.y > FELL) failT = G.time.t; top = null; } else if (own) top = P.state === 'slam' ? top : null; else top = Math.max(top ?? q.y, q.y);
    still = P.grounded && P.speed < 1.2 ? still + dt : 0; if ((tr -= dt) <= 0) { tr = 1; trail.push(q.clone()); if (trail.length > 8) trail.shift(); }
  }
  const searching = () => { if (trail.length < 8) return false; let l = 0; for (let i = 1; i < 8; i++) l += trail[i].distanceTo(trail[i - 1]); return l > 16 && trail[7].distanceTo(trail[0]) < 10; }, ready = () => G.time.t - failT < FRESH || still > .6 || searching();
  let outside = 0, side = false, low = 0, left = 0, rest = 0, yaw = 0, rung = false, grow = 0, mesh = null, t = 0, dt0 = 0;
  const off = () => !G.game.level || G.game.levelId === 'hermit' || G.game.levelId === 'peal' || G.tide?.on || G.peal?.active || G.combat?.boss?.awake;
  G.events.on('checkpoint', () => { rung = true; H.fails = 0; if (H.on && !H.riding) pop(); });
  G.events.on('player:respawn', () => { H.fails++; failT = G.time.t; top = null; trail.length = 0; low = 0; if (H.on && !H.riding) pop(); });
  function levelStart() { rung = false; failT = -1e9; top = null; still = 0; trail.length = 0; H.fails = 0; clear(); } function clear() { has = false; back = wall = same = 0; caught = -1e9; H.on = side = false; H.riding = low = rest = grow = outside = 0; if (mesh) mesh.visible = false; }
  function pop() { H.on = side = false; rest = REST; G.fx?.burst?.('bubbles', pos, { n: 18 }); G.events.emit('help', { step: 'pop', gold: H.gold, pos }); }
  // the post after the last one, as the place was built; none if a fight lies on the way that is not won
  function next() {
    const l = (G.game.level.entities || []).filter(e => e.type === 'checkpoint'), P = e => e.pos.isVector3 ? e.pos : a.set(...e.pos).clone(), c = G.game.checkpoint.pos; let i = -1, bd = 9; l.forEach((e, k) => { const d = P(e).distanceTo(c); if (d < bd) { bd = d; i = k; } }); const e = l[i + 1]; if (i < 0 || !e) return null; const q = P(e);
    for (const f of G.combat?.encounters || []) { if (['done', 'clear', 'cleared', 'won'].includes(f.state)) continue; const p = f.pos || f.def?.pos; if (p && p.x > Math.min(c.x, q.x) - 14 && p.x < Math.max(c.x, q.x) + 14 && p.z > Math.min(c.z, q.z) - 14 && p.z < Math.max(c.z, q.z) + 14 && p.y > Math.min(c.y, q.y) - 10 && p.y < Math.max(c.y, q.y) + 10) return null; } return { pos: q, yaw: e.face ?? 0 };
  }
  // beside him, in the picture, on firm ground
  function place() {
    const P = G.player, run = P.speed > 2, y = run ? heading() : G.cam?.yaw ?? P.yaw, c = wrap((G.cam?.yaw ?? y) - y), k = c >= 0 ? 1 : -1;   /* beside the way he runs, on the side the lens looks to; before him never as long as there is room beside */ for (const [d, s] of run ? [...(G.camera.aspect < 1 ? [[3.7, .68 * k], [3.7, -.68 * k]] : []), [3.8, .95 * k], [3.8, -.95 * k], [3.6, 1.35 * k], [3.6, -1.35 * k], [3.4, 1.9 * k], [3.4, -1.9 * k]] : [[3.4, .7], [3.4, -.7], [3.2, 1.1], [3.2, -1.1], [3, 1.5], [3, -1.5], [3.4, 0], [2.6, 2.4], [2.6, -2.4]]) { a.set(P.pos.x + Math.sin(y + s) * d, P.pos.y + 1.6, P.pos.z + Math.cos(y + s) * d); const g = G.physics.raycast(a, DOWN, 3.2); if (!g || g.normal.y < .7 || g.mesh?.userData.hazard || [.45, 1, 1.7].some(h => G.physics.raycast(V().set(P.pos.x, P.pos.y + h, P.pos.z), a.clone().sub(P.pos).setY(0).normalize(), d + .5)) || Math.abs(g.point.y - P.pos.y) > .6) continue; pos.set(a.x, g.point.y + R + .25, a.z); return true; } return false;
  }
  function show(gold, goal, face) { side = false; if (!place()) return; to.copy(goal); yaw = face; H.gold = gold; H.on = true; left = STAY; grow = 0; inside = wants = leapt = 0; head0 = heading(); told(gold); G.fx?.burst?.('bubbles', pos, { n: 24 }); G.events.emit('help', { step: 'show', gold, pos }); }
  // once in a save, each kind
  function told(gold) { const S = G.save?.data?.settings, n = gold ? 'sawGold' : 'sawBubble'; if (!S || S[n]) return; S[n] = true; G.save.write?.(); G.ui?.toast?.(gold ? 'Stuck? Stand in the golden one, it takes you on.' : 'Lost? Stand in the bubble, it takes you back up.', 4.2); }
  // does he want in? Standing in it, leaping into it, or turned towards it and running straight in
  function wanted(dt) {
    const P = G.player, dx = pos.x - P.pos.x, dz = pos.z - P.pos.z, d = Math.hypot(dx, dz), to = Math.atan2(dx, dz), near = P.pos.distanceTo(pos) < R + .55 || P.grounded && d < R + .3 && Math.abs(pos.y - 1.6 - P.pos.y) < 1;   /* what looks inside is inside: the ball hangs 1.6 m over his feet, and measured from its middle whoever stood 1.1 m beside it stood outside (guest 8: six seconds in it, and nothing) */ if (G.input.jump?.pressed && d < 7 && d > .5 && Math.abs(wrap(to - heading())) < .5) leapt = 1.1; else leapt = Math.max(0, leapt - dt);
    if (P.speed > 2 && d > 1.2 && Math.abs(wrap(to - heading())) < .28 && Math.abs(wrap(to - head0)) > .45) wants += dt; else if (!near) wants = Math.max(0, wants - dt * 2); if (!near || ['cine', 'swim', 'dead', 'zip', 'slam', 'hurt'].includes(P.state) || P.vel.length() > 16) { inside = Math.max(0, inside - dt); return false; }
    if (P.speed < 3.5) inside += dt; return inside > .25 || wants > .16 || (leapt > 0 && !P.grounded);
  }
  // ---- the stone he stood on last, and the fall that is one
  const ledge = V(), from = V(), lastSlip = V(); let same = 0, sameT = -1e9, caught = -1e9, jumped = false, counted = false, rise = 0, has = false, look = 0, back = 0, wall = 0, tick = 0, slam = 0; H.slips = 0;
  const inClimb = p => (G.game.level.climbs || CLIMBS[G.game.levelId] || []).some(c => p.y > c.y0 - SLIP - 8 && p.y < c.y1 + 6 && Math.hypot(p.x - c.x, p.z - c.z) < c.r);
  function slip(dt) {
    const P = G.player, q = P.pos; if (P.state === 'slam') { slam = .8; counted = true; } else slam = Math.max(0, slam - dt);
    if (back > 0) { back += dt; const k = Math.min(1, back / .5), e = k * k * (3 - 2 * k); q.lerpVectors(from, ledge, e); q.y += Math.sin(k * Math.PI) * 1.1 + .25 * (1 - k); pos.set(q.x, q.y + .9, q.z); if (k >= 1) { back = 0; H.on = false; const hp = P.health; P.setCine(false); P.teleport(ledge, look); P.health = hp; G.events.emit('help', { step: 'pop', slip: true, gold: false, pos }); if (same >= FAILS) { /* four times from the same stone: the golden one stands beside him at once */ const n = next(); same = 0; if (n) { rest = 0; show(true, n.pos, n.yaw); if (H.on) left = 6; } } G.fx?.burst?.('bubbles', pos, { n: 14 }); } return true; }
    if (P.grounded) { wall = 0; jumped = counted = false; if (P.groundMover || P.state === 'hurt' || P.groundNormal.y < .75) return false; if ((tick -= dt) > 0) return false; tick = .08; for (let i = 0; i < 4; i++) { const g = G.physics.raycast(a.set(q.x + Math.cos(i * 1.571) * .3, q.y + .6, q.z + Math.sin(i * 1.571) * .3), DOWN, 1.1); if (!g || g.mover || g.mesh?.userData.hazard) return false; } ledge.copy(q); look = P.speed > 2 ? P.yaw : G.cam?.yaw ?? P.yaw; has = true; return false; }
    if (!has || slam > 0 || ['zip', 'swim', 'cine', 'dead', 'hurt', 'slam'].includes(P.state) || G.game.state !== 'playing' || (G.combat?.flood?.on && ledge.y < G.combat.flood.y + 1)) return false;   /* never back onto a stone the sea already has (Ivo) */ const down = ledge.y - q.y;
    if (P.vel.y > 3 || P.state === 'zip' || P.state === 'ring') jumped = true;
    if (!counted && P.vel.y < -4 && down > (P.aimTarget ? SLIP * 2 : SLIP) && inClimb(ledge) && !(G.combat?.fight && G.combat.fight.pos.distanceTo(ledge) < G.combat.fight.radius)) {
      const g = G.physics.groundAt(q.x, q.y + .5, q.z, 40); if (g && g.point.y > ledge.y - LAND) return false; counted = true; if (!jumped || !upwards(q)) return false;
      const now = G.time.t; same = lastSlip.distanceTo(ledge) < 3 && now - sameT < MINUTE ? same + 1 : 1; sameT = now; lastSlip.copy(ledge); H.slips++; G.events.emit('slip', { n: same, pos: ledge }); if (same < 2 || (g && g.point.y > ledge.y - LOSS) /* a fall of eight metres one climbs again oneself */ || now - caught < MINUTE * 2 /* and not again for two minutes, wherever it is */ || G.save.data.settings.assistCatch === false) return false;
      caught = now; back = 1e-4; from.copy(q); H.gold = false; H.on = true; left = 9; grow = .3; pos.copy(q); P.setCine(true); G.events.emit('help', { step: 'take', slip: true, gold: false, pos }); return true;
    }
    // on a wall that leads nowhere: nothing to stand on below or beside him, no gong in reach
    rise = P.vel.y > .5 ? .6 : Math.max(0, rise - dt);   /* whoever still jumps is not lost: never while he rises, nor just after (Juno). Only after two and a half seconds of it, and then on the way down */
    if (down > 4.5 && fell) { if ((tick -= dt) > 0) return false; tick = .1; const lost = !P.aimTarget && !G.targets.near(q, 13).length && !stand(q); wall = lost ? wall + .1 : 0; if (wall >= .55 && P.vel.y < 0 && (rise <= 0 || wall > 2.5)) { wall = 0; fell(); return true; } } return false;
  }
  // was he on his way up? No stick is a yes; a stick must point to something to stand on that lies no lower than the stone he came from
  function upwards(q) { const m = G.input.move, y = G.cam?.yaw ?? Math.PI, s = Math.sin(y), c = Math.cos(y), x = s * m.y - c * m.x, z = c * m.y + s * m.x, l = Math.hypot(x, z); if (l < .25) return true; for (const turn of [0, .35, -.35, .7, -.7]) { const dx = (x * Math.cos(turn) - z * Math.sin(turn)) / l, dz = (x * Math.sin(turn) + z * Math.cos(turn)) / l; for (let d = 1.5; d < 15; d += 1.5) { const g = G.physics.groundAt(q.x + dx * d, ledge.y + 6, q.z + dz * d, 6.8); if (g && g.normal.y > .7 && Math.hypot(q.x + dx * d - ledge.x, q.z + dz * d - ledge.z) > 2.2) return true; } } return false; }
  // anything to stand on within a good jump: under him down to the bottom of the world, or beside him up to three metres higher
  function stand(q) { const kill = G.game.level.killY; { const g = G.physics.groundAt(q.x, q.y + 1, q.z, q.y - kill + .5); if (g && g.normal.y > .65) return true; }   /* a steep wall that he slides down is nothing to stand on */ for (const d of [3.5, 7]) for (let i = 0; i < 8; i++) { const g = G.physics.groundAt(q.x + Math.cos(i * .785) * d, q.y + 3, q.z + Math.sin(i * .785) * d, 14); if (g && g.normal.y > .7) return true; } return false; }
  function step(dt) {
    if (G.game.level) mind(dt);
    if (G.game.level && !off() && !H.riding && slip(dt)) return true; if (back > 0) return true;
    if (off()) { if (H.on) clear(); return false; } const P = G.player, c = G.game.checkpoint;
    if (H.riding) { H.riding += dt; const k = Math.min(1, H.riding / .75); P.pos.x += (pos.x - P.pos.x) * Math.min(1, dt * 12); P.pos.z += (pos.z - P.pos.z) * Math.min(1, dt * 12); pos.y += dt * (3 + 22 * k * k); P.pos.y = pos.y - .8; if (k >= 1) { H.riding = 0; H.on = false; rest = 3; const hp = P.health; P.setCine(false); P.teleport(to, yaw); P.health = hp; G.cam?.snap?.(); G.fx?.burst?.('bubbles', to, { n: 30 }); G.events.emit('help', { step: 'pop', gold: H.gold, pos: to }); if (H.gold) H.fails = 0; } return true; }
    if (G.game.state !== 'playing') return false; rest = Math.max(0, rest - dt);
    if (H.on) { left -= dt; if (wanted(dt)) { H.riding = 1e-4; P.setCine(true); G.events.emit('help', { step: 'take', gold: H.gold, pos }); } else if (left <= 0 || P.pos.distanceTo(pos) > 26 || (!H.gold && !side && c.pos.y - P.pos.y < DROP * .6)) pop(); return false; }
    if (rest > 0 || !P.grounded || P.groundMover || P.state === 'hurt' || G.combat?.fight) { low = Math.max(0, low - dt * .5); return false; }
    /* THROWN OUT OF THE CHURCH (Tess): his post is within the walls, he walks on the ground beside them and there is no door. He stands only a few metres lower, so the rule above never came; one ran round it for 300 s */
    if (rung && G.game.levelId === 'cathedral' && Math.abs(c.pos.x) < 13.5 && c.pos.z < 26 && c.pos.z > -90 && Math.abs(P.pos.x) > 13.5 && P.pos.z < 24 && P.pos.z > -90 && P.pos.y < 8 && c.pos.y > P.pos.y + 3) { if ((outside += dt) > 8) { outside = 0; show(false, c.pos, c.yaw); if (H.on) side = true; else rest = 1; } return false; } outside = 0;
    if (rung && c.pos.y - P.pos.y > DROP) { if (!ready()) low = Math.max(0, low - dt * .5); else if ((low += dt) > WAIT) { low = 0; show(false, c.pos, c.yaw); if (!H.on) rest = .6; else H.fails++; } }
    else if ((H.fails >= FAILS && P.pos.distanceTo(c.pos) < 9) || (same >= FAILS && P.pos.distanceTo(lastSlip) < 5)) { if (!ready()) low = Math.max(0, low - dt * .5); else if ((low += dt) > WAIT) { low = 0; const n = next(); if (n) show(true, n.pos, n.yaw); else H.fails = 0; same = 0; if (!H.on) rest = 2; } } else low = 0; return false;
  }
  function frame(dt, real) {
    if (!H.on) { if (mesh) mesh.visible = false; return; } if (!mesh) { mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color() } }, vertexShader: 'uniform float uT; varying vec3 n,v; void main(){ vec3 p=position*(1.+.035*sin(position.y*5.+uT*3.1)+.025*sin(position.x*6.-uT*2.3)); vec4 q=modelViewMatrix*vec4(p,1.); n=normalize(normalMatrix*normal); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec3 n,v; void main(){ float f=pow(1.-max(dot(n,v),0.),2.2), s=smoothstep(.93,.97,dot(n,normalize(vec3(-.45,.62,.64)))), w=.5+.5*sin(n.y*7.+uT*1.7); gl_FragColor=vec4(uC*(.55+.9*f)+vec3(1.)*s, clamp(.10+.75*f+.05*w+s,0.,.95)); }' })); mesh.userData.camIgnore = true; mesh.renderOrder = 6; G.scene.add(mesh); }
    t += real; grow += (1 - grow) * (1 - Math.exp(-7 * real)); mesh.visible = true; mesh.material.uniforms.uT.value = t; mesh.material.uniforms.uC.value.setHex(H.gold ? 0xffd36a : 0xbff4ff); mesh.position.set(pos.x, pos.y + Math.sin(t * 2.1) * .12, pos.z); const w = left < 2.5 && !H.riding ? .85 + .15 * Math.sin(t * 16) : 1; mesh.scale.setScalar(R * grow * w);
    if (Math.random() < real * 5) G.fx?.burst?.('bubbles', pos, { n: 2 });
  }
  return H;
}
