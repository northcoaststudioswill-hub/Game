// THE BEACH IS THE MENU (Bo). Every screen of the title, and the pause, is a place to stand: the lens walks there in one move under 0.7 s, nothing is covered up.
// Tolly answers: he looks where one chooses. The five ropes under the arch are the five places; an empty rope is a bell still missing. This file moves the camera and Tolly's look, it decides nothing.
import { CSS } from './beach-css.js';
import { HUD } from './hud-css.js';
export function createBeach(G, ui) {
  document.body.append(Object.assign(document.createElement('style'), { textContent: CSS + HUD }));
  const V = G.THREE.Vector3, UP = new V(0, 1, 0), Q = G.THREE.Quaternion, v = () => new V(), tp = v(), tl = v(), fp = v(), cp = v(), fw = v(), rt = v(), o = v(), d = v(), pv = v(), fq = new Q(), tq = new Q(), cq = new Q(), m4 = new G.THREE.Matrix4(), livep = v(), liveq = new Q();
  let key = '', t = 1, T = .6, on = false, clock = 0, held = false, spot = null, intoId = null, yaw0 = null, hop = 9, credN = -1; let glow = null, orb = null; const fl = v(), lk = v(), ease = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => { a %= 6.28319; return a > Math.PI ? a - 6.28319 : a < -Math.PI ? a + 6.28319 : a; };
  const at = (out, r, u, f) => out.copy(o).addScaledVector(rt, r).addScaledVector(UP, u).addScaledVector(fw, f), rungs = () => G.chars.home.rungs?.() || [];
  // where a place hangs: its rope under the arch; the Peal has the open sky behind the arch
  function rope(id, out) { const r = rungs().find(r => r.id === id); if (r) return out.set(r.top.x, r.y, r.top.z); return at(out, 0, 36, 26); }
  const word = () => { const s = ui.word() || ''; return /^(Play|Cont|Climb)/.test(s) ? 'play' : /^High/.test(s) ? 'tide' : /^Pla/.test(s) ? 'places' : /^Bel/.test(s) ? 'bells' : 'settings'; };
  // the pause: out of the follow camera to his side, wherever there is room; nowhere room: it stays
  function pauseSpot() { const P = G.player.pos; d.copy(livep).sub(P); const a0 = Math.atan2(d.x, d.z), h = pv.copy(P).addScaledVector(UP, 1.1); spot = null; for (const a of [.75, -.75, 1.25, -1.25, .35, -.35, 1.9, -1.9, 2.6]) for (const u of [.16, .5]) { d.set(Math.sin(a0 + a), u, Math.cos(a0 + a)).normalize(); const hit = G.physics.raycast(h, d, 5.2); if (hit && hit.distance < 4.4) continue; const dist = hit ? hit.distance - .5 : 4.5; spot = { p: h.clone().addScaledVector(d, dist), a: a0 + a }; return; } }
  // a place to stand for every screen. Fills tp, tl; returns the name of the place, a new name starts a walk
  function station(s) {
    const tall = G.camera.aspect < 1, k = tall ? 0 : clamp((G.camera.aspect - .9) / .8), w = Math.sin(clock * .23) * .3, u = Math.sin(clock * .17) * .1;
    if (G.game.state === 'paused') { if (!spot) { tp.copy(livep); tl.set(0, 0, -6).applyQuaternion(liveq).add(livep); return 'p-stay'; } const near = s === 'pause' ? 1 : .86; tp.copy(G.player.pos).addScaledVector(UP, 1.1); d.copy(spot.p).sub(tp).multiplyScalar(near); tl.copy(tp); tp.add(d); d.set(Math.cos(spot.a), 0, -Math.sin(spot.a)); tl.addScaledVector(d, tall ? 0 : -1.35 * k).addScaledVector(UP, tall ? -1.25 : .1); return 'p-' + (s === 'pause' ? 'pause' : 'small'); }
    if (intoId) { rope(intoId, pv); tp.copy(pv).addScaledVector(fw, -1.6).addScaledVector(UP, -1.5); tl.copy(pv).addScaledVector(UP, .4); return 'into'; }
    if (s === 'levels') { const id = ui.place(); rope(id, pv); if (id === 'peal') { /* no rope and no rock: straight up, the open sky over the arch */ at(tp, w * .5, 5.2 + u, 6); at(tl, 0, 19, 21); return 'l-peal'; } if (tall) { tp.copy(pv).addScaledVector(fw, -7.6).addScaledVector(UP, -4.1); tl.copy(pv).addScaledVector(UP, -2.5); } else { at(tp, (pv.x - o.x) * rt.x * .42 + w * .5, 5.2 + u, 11.6); at(tl, (pv.x - o.x) * rt.x * .5, 8.1, 21); } return 'l-' + id; }
    if (s === 'credits') { at(tp, -3.0 * k + w, 1.55 + u, tall ? -6.6 : -5.6); at(tl, -.6 * k, tall ? 6.2 : 5.4, 14); return 'credits'; }
    if (s === 'bells') { at(tp, -1.25 * k, 1.25, tall ? -4.9 : -3.5); at(tl, -1.25 * k, tall ? 2.15 : 1.15, 0); return 'bells'; }
    if (s === 'title') { const c = word(), dy = c === 'tide' ? 1.5 : c === 'places' ? 1.9 : c === 'settings' ? -.15 : 0, zz = c === 'bells' ? .8 : c === 'settings' ? .35 : 0; if (tall) { at(tp, w, .7 + u, -7.2 + zz); at(tl, w * .4, .95 + dy * .45, 2); } else { at(tp, -2.5 * k + w, .62 + u, -5 + zz); at(tl, -1.55 * k + w * .6, 2.75 + dy, 3); } return 't-' + c; }
    const sit = { settings: 0, controls: .5, assists: -.4, ask: .9 }[s] || 0; const far = innerWidth < 1000 ? 1.75 : 1; at(tp, (1.45 * far + sit * .2) * k + w * .5, 1.0 + sit * .1, (tall ? 5.6 : 3.7) - Math.abs(sit)); at(tl, (1.3 * far + sit * .1) * k, tall ? -.35 : 1.05, 0); return 's-' + s;
  }
  // so near to him the glow of HIGH eats his boots and the engraving: half of it while the title stands (Kit does the same in the arrivals)
  function soft(v) { const b = G.art?.post?.cu?.bloom; if (!b) return; if (v) { if (glow === null || b.value !== glow * .5) glow = b.value; b.value = glow * .5; } else if (glow !== null) { if (b.value === glow * .5) b.value = glow; glow = null; } }
  // Tolly: which way he stands and where his eyes go
  function tolly(s, real) {
    const P = G.player, M = G.chars.tolly.menu ??= { look: [0, 0], happy: 0, up: 0, lift: 0 }, y = yaw0, c = s === 'title' ? word() : s; let want = y, up = 0, happy = 0, lx = 0, ly = 0;
    if (s === 'bells') return void (M.up = M.happy = M.lift = 0); if (c === 'tide' || c === 'places') { up = 1; want = y + (c === 'places' ? .25 : -.5); } else if (c === 'bells') want = y + 2.1; else if (c === 'play') { ly = .03; happy = 0; } else if (s === 'levels') { rope(ui.place(), pv); want = Math.atan2(pv.x - o.x, pv.z - o.z); up = 1; } else if (s === 'credits') { want = y + .1; up = .5; } else { want = Math.atan2(G.camera.position.x - o.x, G.camera.position.z - o.z); lx = .02; ly = .02; happy = s === 'assists' ? 1 : 0; }
    P.yaw += wrap(want - P.yaw) * (1 - Math.exp(-9 * real)); P.facing.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); hop += real; M.look[0] = lx; M.look[1] = ly; M.up = up; M.happy = happy || hop < .7 ? 1 : 0; M.lift = hop < .42 ? Math.sin(hop / .42 * Math.PI) * .55 : 0;
  }
  const B = {
    hop() { hop = 0; }, into(id) { intoId = id; },
    // the names in the credits: each one rings a bell of the arch, he hops, a ring runs over the sand
    name(i) { if (i === credN) return; credN = i; const l = rungs().filter(r => r.done); hop = 0; if (l.length) G.chars.home.ring(l[i % l.length].id); G.art.pulse?.(G.player.pos, 3, .55); },
    frame(real) {
      const st = G.game.state, c = G.camera, s = ui.screen(), pause = st === 'paused'; clock += real; if (!pause) { livep.copy(c.position); liveq.copy(c.quaternion); }
      const mine = !!s && (pause || (st === 'title' && !G.chars.storyOn && !(ui.busy() && !intoId))); soft(mine && !pause); if (!mine) { intoId = null; if (on) { on = false; key = ''; if (G.chars.tolly.menu) G.chars.tolly.menu = null; if (yaw0 !== null && st === 'title') G.player.yaw = yaw0; yaw0 = null; held = st === 'playing' && !G.cam.cinematic && !G.ride?.on; if (held) { t = 0; T = .42; fp.copy(cp); fq.copy(cq); } } if (held) { t += real / T; const k = ease(clamp(t)); c.position.lerpVectors(fp, livep, k); c.quaternion.slerpQuaternions(fq, liveq, k); c.updateMatrixWorld(); if (t >= 1) held = false; } return; }
      if (!on) { on = true; held = false; cp.copy(livep); cq.copy(liveq); if (pause) pauseSpot(); else yaw0 = G.game.level?.spawn.yaw ?? Math.PI; }
      if (!pause) { const y = yaw0 ?? (yaw0 = G.game.level?.spawn.yaw ?? Math.PI); o.copy(G.player.pos); fw.set(Math.sin(y), 0, Math.cos(y)); rt.crossVectors(fw, UP); }
      const n = station(s); if (n !== key) { const small = key && key[0] === n[0] && 'tl'.includes(n[0]); fp.copy(cp); fq.copy(cq); t = 0; T = !key && G.TEST ? .01 : small ? .46 : .64; const go = c => c[0] === 's'; orb = null; if (!pause && key && go(n) !== go(key)) { /* from behind him to his face and back: round him, not past him, so that he is in the picture all the way */ const a0 = Math.atan2(fp.x - o.x, fp.z - o.z); orb = { a0, da: wrap(Math.atan2(tp.x - o.x, tp.z - o.z) - a0), r0: Math.hypot(fp.x - o.x, fp.z - o.z) }; fl.set(0, 0, -6).applyQuaternion(fq).add(fp); T = .68; } key = n; } t += real / T;
      if (!pause) { const g = G.physics.groundAt(tp.x, tp.y + 4, tp.z, 12); if (g && tp.y < g.point.y + .45) tp.y = g.point.y + .45; } tq.setFromRotationMatrix(m4.lookAt(tp, tl, UP)); const u1 = clamp(t), k = orb ? u1 * u1 * (3 - 2 * u1) : ease(u1); /* half round him: evenly, never more than about six degrees a picture */ if (orb && t < 1) { const a1 = Math.atan2(tp.x - o.x, tp.z - o.z), da = orb.da + wrap(a1 - orb.a0 - orb.da), a = orb.a0 + da * k, s1 = Math.sin(Math.PI * k), r = orb.r0 + (Math.hypot(tp.x - o.x, tp.z - o.z) - orb.r0) * k; cp.set(o.x + Math.sin(a) * r, fp.y + (tp.y - fp.y) * k + s1 * .25, o.z + Math.cos(a) * r); const g = G.physics.groundAt(cp.x, cp.y + 4, cp.z, 12); if (g && cp.y < g.point.y + .5) cp.y = g.point.y + .5; lk.lerpVectors(fl, tl, k).lerp(d.copy(o).addScaledVector(UP, 1), s1 * .9); cq.setFromRotationMatrix(m4.lookAt(cp, lk, UP)); } else { cp.lerpVectors(fp, tp, k); cq.slerpQuaternions(fq, tq, k); } c.position.copy(cp); c.quaternion.copy(cq); c.updateMatrixWorld(); if (!pause) tolly(s, real); if (s !== 'credits') credN = -1;
    },
    // where a rope is on the screen, for fingers and mice
    screenOf(id, out) { rope(id, pv).addScaledVector(UP, id === 'peal' || rungs().find(r => r.id === id)?.done ? -.9 : 0).project(G.camera); out.x = (pv.x * .5 + .5) * innerWidth; out.y = (-pv.y * .5 + .5) * innerHeight; return out; },
    get walking() { return t < 1; }, get at() { return key; },
  };
  return B;
}
