// Camera set pieces: title drift, level fly-by, great-bell shot. Owned by Juno. camera.js asks `apply` after placing the normal camera.
import * as THREE from 'three';
import { shots } from '../cine/arrive.js';
import { bellShot } from '../cine/bells.js';
const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const DOWN = new THREE.Vector3(0, -1, 0);
export function createCinema(G) {
  const pos = V(), look = V(), a = V(), b = V(), d = V(), seen = new Set(); let cin = null, pending = null, drift = 0, glow0 = null;
  // a place introduces itself ONCE in a save, not once an evening. 'cine:again' brings it back (Juno)
  const been = id => seen.has(id) || !!G.save?.data?.arrived?.[id], came = id => { seen.add(id); if (G.save?.data) { (G.save.data.arrived ||= {})[id] = 1; G.save.write?.(); } };
  G.events.on('level:unload', () => { leave(); soft(null); cin = null; pending = null; });   // the bell shot moves Tolly: it must be over before the next level places them
  G.events.on('level:start', ({ id }) => { cin = null; pending = (!G.TEST || G.params.has('intro')) && !been(id) ? id : null; });
  G.events.on('bell:great', ({ pos: p }) => finish(p));
  G.events.on('cine:again', ({ id }) => { id ? seen.delete(id) : seen.clear(); const s = G.save?.data; if (s) { if (id) delete s.arrived?.[id]; else delete s.arrived; } });   // the test version: show an arrival once more
  G.events.on('cine:none', () => { cin = null; pending = null; });                       // ... or none this time (Dov)
  const free = (from, dir, want) => { const g = G.physics.raycast(from, dir, want + .5); return g ? Math.max(0, g.distance - .6) : want; };
  const goalOf = l => { const e = (l.entities || []).find(e => ['finish', 'greatfall', 'boss', 'hermit'].includes(e.type)); if (!e) return null; const p = e.pos.isVector3 ? e.pos.clone() : V().fromArray(e.pos); p.y += e.type === 'boss' || e.type === 'hermit' ? 7 : -3; return p; };

  // Pull back from the goal over the whole level until Tolly walks into the picture: shows where you are going, then where you are.
  function intro(id) {
    const own = shots(id, G); if (own) { came(id); cin = { ...own, get fov() { return own.fov; }, update(c, t, live, liveLook) { try { own.update(c, t, live, liveLook); pos.copy(own.pos); look.copy(own.look); } catch (e) { console.error('arrive', e); cin.t = 1e3; pos.copy(live); look.copy(liveLook); } } }; G.game.setState('cutscene'); G.events.emit('cine:intro', { id, dur: cin.dur }); return; }      // cine/arrive.js (Gil)
    const l = G.game.level, goal = goalOf(l); if (!goal) return; came(id); const end = G.camera.position.clone(), sea = (l.seaY ?? 400) - 3;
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
  // the great bell: three strokes, three pictures (cine/bells.js, Kit). It is over as soon as the state is: nobody asks this file for a picture on the ride
  function finish(p) { const own = bellShot(p, G, free); cin = { ...own, get fov() { return own.fov; }, update(c, t) { own.update(c, t); pos.copy(own.pos); look.copy(own.look); }, over: own.end }; }
  const leave = () => { if (cin?.kind !== 'finish') return; const c = cin; cin = null; soft(null); c.over(); }; G.events.on('state', e => { if (!/cutscene|paused|clear/.test(e.state)) leave(); });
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
      if (!cin) return false; cin.t += real; if (cin.kind === 'intro') { const m = Math.hypot(G.input.move.x, G.input.move.y); if (m < .25) cin.calm = true; cin.push = m > .6 ? (cin.push || 0) + real : 0; /* a stranger pushes first: the stick ends it, too, if he means it; whoever still leans on it from the menu must hold it longer */ if ((cin.t > .15 && G.input.any) || (cin.t > .4 && cin.push > (cin.calm ? .22 : 1.1))) cin.t = 1e3; }
      if (cin.t >= cin.dur || (cin.alive && !cin.alive()) || (cin.kind === 'intro' && G.game.state !== 'cutscene')) { const c = cin; cin = null; soft(null); c.over?.(); return false; }
      cin.update(cam, cin.t, live, liveLook); put(cam); soft(cin.kind === 'intro' ? 1 - .45 * (1 - ss((cin.t - cin.dur + .75) / .7)) : .5); return true;
    },
    stop() { leave(); soft(null); cin = null; pending = null; },
  };
  // Close to a face the brass fills the picture, and at high the glow ate the engraving off his bell: in our scenes the glow is half, and it comes back while the lens walks round him, so nobody sees it change
  function soft(k) { const b = G.art?.post?.cu?.bloom; if (!b) return; if (k === null) { if (glow0 !== null) { b.value = glow0; glow0 = null; } return; } glow0 ??= b.value; b.value = glow0 * k; }
  function put(cam) { G.chars?.tolly?.catchUp?.(); cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); }
}
