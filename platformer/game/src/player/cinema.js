// Camera set pieces: title drift, level fly-by, great-bell shot. Owned by Juno. camera.js asks `apply` after placing the normal camera.
import * as THREE from 'three';
import { shots } from '../cine/arrive.js';
const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const DOWN = new THREE.Vector3(0, -1, 0);
export function createCinema(G) {
  const pos = V(), look = V(), a = V(), b = V(), d = V(), seen = new Set(); let cin = null, pending = null, drift = 0;
  G.events.on('level:unload', () => { cin = null; pending = null; });   // the bell shot moves Tolly: it must be over before the next level places them
  G.events.on('level:start', ({ id }) => { cin = null; pending = (!G.TEST || G.params.has('intro')) && !seen.has(id) ? id : null; });
  G.events.on('bell:great', ({ pos: p }) => finish(p));
  const free = (from, dir, want) => { const g = G.physics.raycast(from, dir, want + .5); return g ? Math.max(0, g.distance - .6) : want; };
  const goalOf = l => { const e = (l.entities || []).find(e => ['finish', 'greatfall', 'boss', 'hermit'].includes(e.type)); if (!e) return null; const p = e.pos.isVector3 ? e.pos.clone() : V().fromArray(e.pos); p.y += e.type === 'boss' || e.type === 'hermit' ? 7 : -3; return p; };

  // Pull back from the goal over the whole level until Tolly walks into the picture: shows where you are going, then where you are.
  function intro(id) {
    const own = shots(id, G); if (own) { seen.add(id); cin = { ...own, get fov() { return own.fov; }, update(c, t, live, liveLook) { try { own.update(c, t, live, liveLook); pos.copy(own.pos); look.copy(own.look); } catch (e) { console.error('arrive', e); cin.t = 1e3; pos.copy(live); look.copy(liveLook); } } }; G.game.setState('cutscene'); G.events.emit('cine:intro', { id, dur: cin.dur }); return; }      // cine/arrive.js (Gil)
    const l = G.game.level, goal = goalOf(l); if (!goal) return; seen.add(id); const end = G.camera.position.clone(), sea = (l.seaY ?? 400) - 3;
    d.copy(end).sub(goal).setY(0); const len = d.length(); if (len < 12) return; d.divideScalar(len); let best = null, bs = -1; const near = Math.min(26, len * .5);
    for (const [ang, up] of [[0, .25], [.4, .25], [-.4, .25], [0, .6], [.8, .35], [-.8, .35], [0, 1.1], [0, -.1]]) { const c = Math.cos(ang), s = Math.sin(ang); a.set(d.x * c - d.z * s, up, d.x * s + d.z * c).normalize(); const f = free(goal, a, near); if (f > bs + 2) { bs = f; best = goal.clone().addScaledVector(a, f); } if (f >= near - .1) break; }
    best.y = Math.min(best.y, sea); const N = 14, ys = [], pts = [];
    for (let i = 0; i <= N; i++) { const k = i / N; a.lerpVectors(best, end, k); let y = a.y; if (i && i < N) for (const o of [-6, 0, 6]) { b.set(a.x - d.z * o, sea, a.z + d.x * o); const g = G.physics.raycast(b, DOWN, 600); if (g && g.point.y + 7 > y) y = Math.min(sea, g.point.y + 7); } ys.push(y); }
    for (let r = 0; r < 3; r++) for (let i = 1; i < N; i++) ys[i] = Math.max(ys[i], (ys[i - 1] + ys[i + 1]) / 2);
    for (let i = 0; i <= N; i++) { a.lerpVectors(best, end, i / N); pts.push(new THREE.Vector3(a.x, i && i < N ? ys[i] : a.y, a.z)); }
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), T = clamp(2.6 + len / 220, 2.8, 4); cin = {
      kind: 'intro', t: 0, dur: T + .5, update(c, t, live, liveLook) { const k = clamp((t - .5) / T, 0, 1), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; path.getPoint(e, pos); const m = ss((e - .72) / .28); look.lerpVectors(goal, liveLook, m); pos.lerp(live, ss((e - .9) / .1)); },
      over() { if (G.game.state === 'cutscene') G.game.setState('playing'); },
    };
    G.game.setState('cutscene'); G.events.emit('cine:intro', { id, dur: cin.dur });
  }
  // Low and close, looking up at the bell with Tolly in the picture, slowly circling while it swings.
  function finish(p) {
    const bell = p.clone(), y0 = Math.atan2(G.player.pos.x - p.x, G.player.pos.z - p.z);
    // try a ring of seats and heights, keep the arc that sees bell and Tolly best; Tolly's own side first
    let best = .4, by = -1, el = -.12, sg = 1; for (const e of [-.22, -.05, .15, .35]) for (const o of [.45, .1, .9, 1.5, 2.2, 3]) for (const s of [1, -1]) {
      let f = 1; for (const w of [-.12, .1, .3, .5]) { const y = y0 + (o + w) * s; a.set(Math.sin(y), e, Math.cos(y)).normalize(); for (const [q, h] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.5], [0, -1.8]]) { b.set(bell.x + a.z * q, bell.y + h, bell.z - a.x * q).addScaledVector(a, 3.2); f = Math.min(f, (free(b, a, 9.8) + 3.2) / 13); } }
      const v = f - o * .07 - Math.abs(e + .22) * .12; if (v > by) { by = v; best = o * s; el = e; sg = s; } }
    const R = Math.max(7, 13 * Math.min(1, by + Math.abs(best) * .07 + Math.abs(el + .22) * .12));
    cin = { kind: 'finish', t: 0, dur: 600, update(c, t) {
      const y = y0 + best + sg * (.36 * ss(t / 3.4) + Math.min(.12, t * .015)), r = R * (1 - .1 * ss(t / 3)); a.set(Math.sin(y), el, Math.cos(y)).normalize(); pos.copy(bell).addScaledVector(a, r); const g = G.physics.groundAt(pos.x, pos.y + 4, pos.z, 6); if (g && pos.y < g.point.y + .7) pos.y = g.point.y + .7; b.copy(bell); b.y -= 1.1; look.copy(b);
      // Tolly dangles from the bell on the rope, turning to face us
      const P = G.player, C = P.clapper, w = Math.sin(t * 3.4) * Math.exp(-t * .3) * .5, x = Math.sin(y), z = Math.cos(y); P.pos.set(bell.x + x * 1.6 + z * w * 3, bell.y - 5 + Math.abs(w) * .8, bell.z + z * 1.6 - x * w * 3); P.yaw = y; P.facing.set(x, 0, z); C.state = 'latched'; C.target = null; C.pos.set(bell.x + x * .9, bell.y - 1.6, bell.z + z * .9);
    }, alive: () => G.game.state === 'cutscene' || G.game.state === 'clear' };
  }
  return {
    get kind() { return cin?.kind || null; }, get fov() { return cin?.fov ?? null; },
    // live = where the follow camera wants to be, liveLook = what it looks at. Returns true if it took the camera.
    apply(cam, real, live, liveLook) {
      const st = G.game.state;
      if (st === 'title') {                                   // low behind Tolly, a tiny bell under an ocean
        const l = G.game.level, P = G.player.pos, y = (l?.spawn?.yaw ?? Math.PI); drift += real; const s = Math.sin(drift * .11) * .42, yy = y + s; d.set(Math.sin(yy), 0, Math.cos(yy));
        const narrow = G.camera.aspect < 1 ? 1.5 : 1, r = (8.4 + Math.sin(drift * .17) * .9) * narrow; pos.copy(P).addScaledVector(d, -r); const g = G.physics.groundAt(pos.x, P.y + 8, pos.z, 16); pos.y = Math.max(P.y + .5, g ? g.point.y + .75 : P.y + .75) + Math.sin(drift * .23) * .12;
        a.set(P.x, P.y + .9, P.z); b.copy(pos).sub(a); const f = free(a, b, b.length()); if (f < b.length() - .3) pos.copy(a).addScaledVector(b.normalize(), Math.max(3, f)); look.copy(P).addScaledVector(d, 6); look.y = P.y + 4.6; put(cam); return true;
      }
      if (pending && st === 'playing' && !G.chars.storyOn) { const id = pending; pending = null; intro(id); }
      if (!cin) return false; cin.t += real; if (cin.kind === 'intro' && cin.t > .15 && G.input.any) cin.t = 1e3;
      if (cin.t >= cin.dur || (cin.alive && !cin.alive()) || (cin.kind === 'intro' && G.game.state !== 'cutscene')) { const c = cin; cin = null; c.over?.(); return false; }
      cin.update(cam, cin.t, live, liveLook); put(cam); return true;
    },
    stop() { cin = null; pending = null; },
  };
  function put(cam) { cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); }
}
