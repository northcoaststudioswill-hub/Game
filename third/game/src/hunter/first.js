// The first forty seconds of a new walk (Esme's idea, finished by Kit). Without a word SHE shows you, twice, what a line is for:
//   1  before you have done anything she skates a ring in front of you, stands in it, and the ground stands up under her. She looks at you, and is gone like dust. The pillar stays.
//   2  when your own first ring has lifted you (or, if you draw none, after a while) she skates round one of the old hoop masts, stays OUTSIDE, and the ground takes it. This time she
//      does not go away: she looks up at you and begins to walk. That is the one who follows.
// The masts belong here too: nine hoops on long poles. Whoever closes a ring round one, from outside, sees it fall; from inside, it goes up with you.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const FIRST = { x: 4.5, z: 269, r: 5.4, lead: 7, speed: 15, wait: .25, look: 2.6, late: 24 };
export const MASTS = [[-7, 249], [26, 254], [-30, 224], [4, 222], [44, 206], [-26, 172], [20, 158], [-12, 126], [26, 104]];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createFirst(G, H) {
  const F = FIRST, MAX = 200, pos = new Float32Array(MAX * 6), geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(pos, 3), ix = [], v = new THREE.Vector3(); at.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < MAX - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setAttribute('position', at); geo.setIndex(ix); geo.setDrawRange(0, 0);
  const blade = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xc4160e, side: THREE.DoubleSide })); blade.frustumCulled = false; blade.visible = false; let added = false;
  let pts = [], act = 0, t = 0, s = 0, shape = null, top = 0, run = 0, way = null, clock = -1, due = -1, mast = null;

  // ---- the masts
  const masts = []; let mgeo = null;
  function build() { const g = [new THREE.CylinderGeometry(.13, .22, 9.6, 7).translate(0, 4.4, 0), new THREE.TorusGeometry(1.55, .13, 6, 26).translate(0, 10.75, 0)]; for (let k = 0; k < 3; k++) g.push(new THREE.CylinderGeometry(.07, .09, 2.6, 5).rotateZ(.62).translate(.72, .75, 0).rotateY(k * 2.094)); return mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q)); }
  function raiseMasts(on) {
    for (const m of masts) { G.scene.remove(m.o); G.physics.removeMover(m.body); } masts.length = 0; if (!on) return; mgeo ??= build();
    for (const [x0, z0] of MASTS) { const p = G.foes.spot?.(x0, z0) || [x0, z0], o = new THREE.Mesh(mgeo, G.art.material('wood')); o.castShadow = o.receiveShadow = true; o.name = 'mast'; const yaw = Math.sin(x0 * 3.1) * .5; o.position.set(p[0], G.ground.height(p[0], p[1]), p[1]); o.rotation.set(0, yaw, Math.sin(z0) * .03, 'YXZ'); G.scene.add(o); o.updateMatrixWorld(true); const body = { object: o, colliders: [o] }; G.physics.addMover(body); masts.push({ o, body, x: p[0], z: p[1], yaw, k: 0, w: 0, fall: 0 }); }
  }
  function drop(m, dir, now = false) { if (m.fall) return; m.fall = 1; m.dir = dir; m.k = now ? 1.42 : .03; m.w = 0; if (now) { m.fall = 2; lay(m); } }
  const lay = m => { m.o.rotation.set(0, m.dir, 0, 'YXZ'); m.o.rotateX(m.k); m.o.position.set(m.x, G.ground.height(m.x, m.z) + Math.sin(m.k) * .2, m.z); };
  function sway(dt) { for (const m of masts) { if (m.fall === 1) { m.w += (.35 + 2.3 * Math.sin(m.k)) * dt; m.k += m.w * dt; const L = 10.6, x = m.x + Math.sin(m.dir) * Math.sin(m.k) * L, z = m.z + Math.cos(m.dir) * Math.sin(m.k) * L, y = G.ground.height(m.x, m.z) + Math.cos(m.k) * L; if (y <= G.ground.height(x, z) + .3 || m.k > 1.5) { m.fall = 2; v.set(x, y, z); G.fx.burst?.('salt', v, { n: 30 }); G.fx.burst?.('shade', v, { n: 8 }); G.events.emit('mast:down', { pos: v.clone(), x: m.x, z: m.z }); if (G.player.pos.distanceTo(v) < 60) G.cam?.shake?.(.28, .3); } lay(m); } else if (!m.fall) { const y = G.ground.height(m.x, m.z); if (Math.abs(y - m.o.position.y) > .01) m.o.position.y = y; } } }
  const across = m => { const P = G.player.pos, a = Math.atan2(m.x - P.x, m.z - P.z); return a + (Math.sin(m.x) > 0 ? 1.35 : -1.35); };   // sideways to whoever looks, so the fall is seen
  G.events.on('loop:down', e => { const q = e.shape?.poly || e.poly; if (q) for (const m of masts) if (!m.fall && G.ground.inside(q, m.x, m.z)) drop(m, across(m)); });

  // ---- her way: straight in, once round, and (outside) a few metres on. a = which way she comes, c = the middle
  const path = (w, d) => { const p = d < F.lead ? { x: w.r, z: F.lead - d, yaw: Math.PI } : d < w.L ? { x: Math.cos((d - F.lead) / w.r) * w.r, z: -Math.sin((d - F.lead) / w.r) * w.r, yaw: Math.PI + (d - F.lead) / w.r } : { x: w.r, z: w.L - d, yaw: Math.PI }, c = Math.cos(w.a), n = Math.sin(w.a); return { x: w.x + p.x * c + p.z * n, z: w.z - p.x * n + p.z * c, yaw: p.yaw + w.a }; };
  const draw = () => { let n = 0; for (const p of pts) { if (n >= MAX) break; pos.set([p.x, p.y - .1, p.z, p.x, p.y + .42, p.z], n * 6); n++; } geo.setDrawRange(0, Math.max(0, n - 1) * 6); at.needsUpdate = true; blade.visible = n > 1; };
  function end() { act = 0; pts = []; blade.visible = false; H.mode = 'sleep'; H.speed = 0; }
  function begin(n, x, z, r, a = 0) { if (!added) { G.scene.add(blade); added = true; } act = n; t = s = run = top = 0; shape = null; pts = []; way = { x, z, r, a, L: F.lead + Math.PI * 2 * r }; H.gap = 99; H.near = 0; const p = path(way, 0); H.pos.set(p.x, G.ground.height(p.x, p.z), p.z); H.yaw = p.yaw; H.mode = 'walk'; }
  const free = w => { for (let d = 0; d <= w.L + 6; d += 1.5) { const p = path(w, d); if (G.ground.top(p.x, p.z) || !G.ground.cutable(p.x, p.z)) return false; } return true; };
  // which mast? standing, 16 to 75 m off, about 30 is best, and near to the direction the giants are in
  function choose(yaw, cone) { const P = G.player.pos; let best = null, bs = 1e9; for (const m of masts) { if (m.fall || G.ground.top(m.x, m.z)) continue; const d = Math.hypot(m.x - P.x, m.z - P.z), off = Math.abs(wrap(Math.atan2(m.x - P.x, m.z - P.z) - yaw)); if (d < 16 || d > 75 || off > cone) continue; let e = 0; { const h = G.ground.top(P.x, P.z), n = h && h.kind === 'pillar' ? 20 : 0; for (let k = 1; k <= n; k++) if (G.ground.top(P.x + (m.x - P.x) / d * k, P.z + (m.z - P.z) / d * k) === h) e = k; }   /* her own pillar must not stand in the way */ const q = Math.abs(d - 30) / 30 + off * 1.2 + e * .14; if (q >= bs) continue; for (const a of [0, 1.57, -1.57, 3.14]) { const w = { x: m.x, z: m.z, r: 5, a, L: F.lead + Math.PI * 10 }; if (free(w)) { bs = q; best = { m, a }; break; } } } return best; }
  const giants = () => { let x = 0, z = 0; for (const w of G.foes?.walkers || []) { const p = (w.W || w).pos, d = Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z) || 1; x += (p.x - G.player.pos.x) / d; z += (p.z - G.player.pos.z) / d; } return Math.atan2(x, z); };
  function second(yaw, cone) { const c = choose(yaw, cone); if (!c) return false; mast = c.m; begin(2, c.m.x, c.m.z, 5, c.a); const P = G.player.pos, b = Math.atan2(c.m.x - P.x, c.m.z - P.z), g = wrap(giants() - b); if (P.y - G.ground.base(P.x, P.z) > 5) G.cam?.vista?.(7, b + (g < 0 ? -1 : 1) * Math.min(.34, Math.abs(g) + .1), 1.4, .33, 0, 9); return true; }
  // your first ring: up, and all three of them in one picture, and the mast she is going to
  G.events.on('loop:up', e => { if (!e.first) return; const g = giants(), c = clock >= 0 ? choose(g, 1.1) : null; let y = g; if (c) y = g + wrap(Math.atan2(c.m.x - G.player.pos.x, c.m.z - G.player.pos.z) - g) * .45; G.cam?.vista?.(c ? 8.5 : 5, y, 1.5, .1, 1.2, 15); if (clock >= 0) due = Math.max(due, 1.5); });

  const A = {
    masts, get active() { return act > 0; }, stop() { if (act) end(); clock = due = -1; }, levelStart(l) { A.stop(); raiseMasts(l?.id === 'plain'); },
    start() { clock = 0; due = -1; begin(1, F.x, F.z, F.r); },
    tick(dt) {
      sway(dt); if (clock >= 0 && G.game.state === 'playing') { clock += dt; if (!act) {
        if (due > 0 && (due -= dt) <= 0) { due = -1; if (!second(giants(), 1.1) && !second(G.cam.yaw, .6)) clock = -1; }
        else if (due < 0 && clock > F.late && !G.game.stats.loops && second(G.cam.yaw, .5)) due = -2; if (clock > 75) clock = -1; } }
      if (!act) return due > 0;   // between the two she does not wake
      t += dt; H.gap = 99; H.near = 0; H.away = Math.hypot(G.player.pos.x - H.pos.x, G.player.pos.z - H.pos.z); if (G.game.state !== 'playing') { if (G.game.state !== 'paused') A.stop(); return true; }
      if (t < (act === 1 ? F.wait : .1)) return true; const w = way, out = act === 2 ? 5.5 : 0;
      if (s < w.L + out) {
        H.mode = 'line'; const v = F.speed * Math.min(1, .5 + t * 1.2) * (s > w.L ? Math.max(.25, 1 - (s - w.L) / out) : 1); H.speed = v; const was = s; s = Math.min(w.L + out, s + v * dt); const p = path(w, s); H.pos.set(p.x, G.ground.height(p.x, p.z), p.z); H.yaw = p.yaw;
        const q = pts[pts.length - 1]; if (!q || Math.hypot(q.x - p.x, q.z - p.z) > .45) { pts.push({ x: p.x, y: H.pos.y, z: p.z, s }); draw(); } if ((run += v * dt) > 3.2) { run = 0; G.events.emit('hunter:step', { pos: H.pos.clone(), side: 1, speed: v }); }
        if (was < w.L && s >= w.L) { const k = Math.max(0, pts.findIndex(p => p.s >= F.lead - .3)); shape = G.ground.loose(pts.slice(k).map(p => ({ x: p.x, z: p.z })), act === 1 ? { speed: 15, by: 'her', on: true, rise: 7.4 } : { speed: 15, by: 'her', on: false }); pts.length = k; draw(); G.hitstop(.05); G.events.emit('first:close', { n: act, pos: H.pos.clone(), centre: { x: w.x, z: w.z }, area: shape.area }); }
        return true;
      }
      const face = () => { H.speed = 0; H.mode = 'wait'; H.yaw += wrap(Math.atan2(G.player.pos.x - H.pos.x, G.player.pos.z - H.pos.z) - H.yaw) * Math.min(1, dt * 5); };
      if (act === 2) { face(); if ((top += dt) > 2.4) { due = clock = -1; const p = H.pos.clone(); end(); H.wake(p); } return true; }
      // on the ring that is about to go: to the middle, turn round, and up
      const dx = w.x - H.pos.x, dz = w.z - H.pos.z, d = Math.hypot(dx, dz); if (d > .4) { const v = Math.min(5, 1.4 + d * 1.2); H.speed = v; H.pos.x += dx / d * v * dt; H.pos.z += dz / d * v * dt; H.mode = 'line'; } else face();
      H.pos.y = G.ground.height(H.pos.x, H.pos.z); if (d <= .4 && !G.ground.rise(H.pos.x, H.pos.z) && (top += dt) > F.look) { const p = H.pos.clone(); for (let k = 0; k < 5; k++) G.fx.burst?.('salt', p.clone().setY(p.y + .25 + k * .35), { n: 26 }); G.events.emit('first:gone', { pos: p }); end(); }
      return true;
    },
  };
  G.events.on('state', e => { if (e.state === 'playing' && e.from === 'title' && G.game.levelId === 'plain' && !G.game.restoring && G.game.stats.time < 1 && !G.game.stats.walkers.length && !G.ground.shapes.length && !G.params.has('nosister') && !G.night?.on) A.start(); });
  G.events.on('resume', () => { A.stop(); for (const m of masts) if (G.ground.surface(m.x, m.z) === 'pit') drop(m, across(m), true); });
  return A;
}
