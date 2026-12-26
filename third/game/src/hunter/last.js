// The last scene. (Knox, from Vera's idea, the Leader's end and Juno's sentence: the first ending of ours that is also a control.)
//   begin -> circle: draw the largest ring you have ever drawn, round both of you. It will not close while you move.
//   still:  stop. She comes along the line, walking. move: you lost your nerve, she stops too. Nothing is lost, she waits.
//   hand -> close -> night. Steps go out as `last` {step}; Echo, Vera and Pip hang on them.
import * as THREE from 'three';
const clamp = THREE.MathUtils.clamp;
export function createLast(G, H) {
  const L = { on: false, step: '', ready: false, t: 0, start, stop, tick }; let tried = 0, mercy = false, from = null, keep = 0, pushT = 0, at = -1, waited = 0, calm = 0, wait = 0, armed = -1, theirs = false, mine = false;
  const go = s => { if (L.step === s) return; L.step = s; L.t = 0; mine = true; G.events.emit('last', { step: s, pos: G.player.pos.clone() }); mine = false; };
  G.events.on('last', e => { if (!mine) { theirs = true; L.step = e.step; } });
  function start() { if (L.on) return; L.on = true; theirs = false; from = null; tried = 0; mercy = false; at = -1; waited = 0; wait = 0; H.last = true; L.ready = false; calm = 0; G.player.warm?.(); G.line.clear?.(); G.line.hold = true; G.art.sun?.(0); if (!H.awake) H.wake(); H.last = true; go('begin'); }
  function stop() { L.on = false; H.last = false; L.step = ''; if (G.line) G.line.hold = false; armed = -1; }
  G.events.on('walker:down', () => { if ((G.game.stats.walkers?.length || 0) >= 3) armed = 14; });
  G.events.on('level:start', () => { stop(); if ((G.game.stats.walkers?.length || 0) >= 3) armed = 5; });
  // is there a ring? The head must be near an old part of the line, and what lies between must be wide and hold them both
  function ring() { const p = G.line.points, n = p.length; if (n < 60) return null; const h = p[n - 1]; let best = -1, bd = 14; for (let i = 0; i < n - 60; i++) { const d = Math.hypot(p[i].x - h.x, p[i].z - h.z); if (d < bd) { bd = d; best = i; } } if (best < 0) return null; let a = 0; for (let i = best, j = n - 1; i < n; j = i++) a += (p[j].x + p[i].x) * (p[j].z - p[i].z); a = Math.abs(a / 2); return a > 900 ? { from: best, area: a } : null; }
  function tick(dt) {
    if (!L.on) { if (armed > 0 && G.game.state === 'playing' && (armed -= dt) <= 0) start(); return false; }
    L.t += dt; const P = G.player, d = Math.hypot(P.pos.x - H.pos.x, P.pos.z - H.pos.z), push = Math.hypot(G.input.move.x, G.input.move.y) > .25; calm = push ? 0 : calm + dt; pushT = push ? pushT + dt : 0; const slow = !push;
    if (!push && calm > .2 && P.speed > .05 && ['circle', 'move', 'still'].includes(L.step)) P.pay(Math.min(1, dt * 1.6));   // letting go IS standing still: the blade turns and she stops in about two seconds
    if (L.step === 'begin' && L.t > 8) go('circle');
    if (L.step === 'circle' || L.step === 'move' || L.step === 'still') {
      const r = P.speed > 1 ? ring() : null; if (r) { from = r; keep = 9; } else if (from && P.speed > 4 && (keep -= dt) <= 0) from = null; if (L.step !== 'still') tried += dt; if (tried > 30 && calm > 2.5) mercy = true; L.ready = !!from || mercy; /* a wall in the way, or a hand that cannot draw so wide: whoever has tried and then stands still is close enough */   // once the ring is there it waits for her: nine seconds of skating on, or for ever if she slows down
      if (L.ready && calm > .5 && L.step !== 'still') go('still'); if (L.step === 'still' && pushT > .25) { go('move'); } if (L.step === 'still') waited += dt;
      let v = L.step === 'still' ? clamp(rem(d) / Math.max(3.5, 7 - waited * .3), 1.7, 14) : L.ready ? 0 : d > 34 ? 9 : d > 16 ? 5 : 0; if (!L.ready && slow && d < 5) v = 0; approach(v, dt, d); if (L.step === 'still' && d < .95) { go('hand'); P.setCine?.(true); }
    } else if (L.step === 'begin') approach(d > 40 ? 8 : 0, dt, d);
    else if (G.chars.ownsLast || theirs) return true; /* from the hand on it is Pip's: bodies, timing, camera, end */
    else if (L.step === 'hand') { if (L.t > 9) { go('close'); G.line.closing = 0; G.art.wave?.((P.pos.x + H.pos.x) / 2, (P.pos.z + H.pos.z) / 2, 9); G.cam.shake?.(.15, 2.5); } }
    else if (L.step === 'close') { if (L.t > 6) { go('night'); G.art.night?.(1, 24); G.chars.story?.walk?.(); } }
    else if (L.step === 'night') { if (L.t > 30 && !wait) { wait = 1; G.game.finish(); } }
    return true;
  }
  // Where she is on the line. She never goes back: a ring crosses itself, and at the crossing the nearest point may be an old one (Vera #107: she walked round for ever).
  // `at` is the time stamp of the point under her, not an index, because the line loses points at its old end.
  function find() { const p = G.line.points; let bi = -1, bd = at < 0 ? 16 : 4; for (let i = 0; i < p.length; i++) { if (p[i].t < at) continue; if (at >= 0 && p[i].t > at + 3) break; const q = Math.hypot(p[i].x - H.pos.x, p[i].z - H.pos.z); if (q < bd) { bd = q; bi = i; } } if (bi >= 0) at = p[bi].t; return bi; }
  const rem = d => { const p = G.line.points, i = d < 7 || waited > 16 ? -1 : find(); let s = 0; if (i < 0) return d; for (let k = i + 1; k < p.length; k++) s += Math.hypot(p[k].x - p[k - 1].x, p[k].z - p[k - 1].z); return Math.min(s, 160); };
  // Along the line if there is one under her, else straight; after 25 seconds of waiting straight in any case. Never faster than somebody who is sure.
  function approach(v, dt, d) { const P = G.player, p = G.line.points; H.speed += (v - H.speed) * Math.min(1, dt * 2.5); if (H.speed < .02 || d < .3) return; let tx = P.pos.x, tz = P.pos.z; if (d > 7 && p.length > 8 && !(L.step === 'still' && waited > 16)) { const i = find(); if (i >= 0 && i < p.length - 3) { const q = p[Math.min(p.length - 1, i + 3)]; tx = q.x; tz = q.z; } else at = -1; } const x = tx - H.pos.x, z = tz - H.pos.z, l = Math.hypot(x, z) || 1, m = Math.min(l, H.speed * dt); H.pos.x += x / l * m; H.pos.z += z / l * m; H.pos.y = G.ground.height(H.pos.x, H.pos.z); }
  return L;
}
