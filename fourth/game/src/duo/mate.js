// THE MATE. (Knox)  The computer plays the other one when somebody is alone. Kind, not clever: it serves the human's stick, it wants nothing for itself.
//   You hold: it lets itself be whipped round you.  You push away from it: it plants, whips you and lets go where YOUR STICK points.  No stick, no throw.
//   You hold at a big thing: it holds too.  A steward has you: it comes.  You do nothing: it is silly nearby, and then it waits.
// input(i, dt) -> {world: {x, z}, hold, hop}. Reads the human's real stick (duo wish, mag), never the future and nothing that is outside the picture.
import * as THREE from 'three';
const AIR = new Set(['swung', 'fly', 'sail', 'tumble', 'hop']);
export default function createMate(G) {
  const M = { act: 'follow', look: null, input, get on() { return M.i >= 0; }, get i() { const p = G.input?.p; return p ? p.findIndex(q => q.device === 'mate') : -1; } };
  const v = new THREE.Vector3(), out = { world: { x: 0, z: 0 }, hold: false, hop: false }; let t = 0, push = 0, post = 0, need = .95, aim = null, still = 0, both = 0, cool = 0, lost = 0, thumb = 0, reel = 0, ride = 0, dodge = 0, da = 0, mark = null, markT = 0, load = 0, was = '';
  const flat = (x, z) => { const l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l }; }, seen = p => { v.copy(p).project(G.camera); return v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; }, place = n => G.game.level?.places?.find(p => p.name === n)?.pos;
  // what the human probably means: the best thing in the picture within about thirty degrees of the stick
  function target(h, dir) { let best = null, bs = 0; const look = (p, w) => { const x = p.x - h.pos.x, z = p.z - h.pos.z, d = Math.hypot(x, z); if (d < (p.y - h.pos.y > 1.5 ? 2 : 6) || d > 34) return; const c = (x * dir.x + z * dir.z) / d; if (c < .86) return; const s = w * c * c * (1 - d / 60); if (s > bs && seen(p)) { bs = s; best = p; } }; for (const e of G.loot.placed) look(e.pos, e.kind === 'ours' ? 1.1 : 1); const W = G.day?.wish; if (W?.at) look(W.at, 1.5); return best; }
  // seconds of winding for a distance (Juno's table: 0.3 s 8 m, 0.6 12, 0.9 17, 1.2 23)
  const wind = d => Math.max(.4, Math.min(1.3, .3 + (d - 8) * .06));
  function input(i, dt = 1 / 60) {
    const D = G.duo; out.world.x = out.world.z = 0; out.hold = out.hop = false; if (!D?.both) return out; const me = D.both[i], h = D.both[1 - i], H = G.input.p[1 - i]; if (G.game.state !== 'playing') { push = post = still = both = 0; return out; }
    t += dt; cool -= dt; thumb -= dt; const go = (x, z, k = 1) => { const q = flat(x, z); out.world.x = q.x * k; out.world.z = q.z * k; }, dx = h.pos.x - me.pos.x, dz = h.pos.z - me.pos.z, L = Math.hypot(dx, dz), stick = h.mag > .3, dir = stick ? flat(h.wish.x, h.wish.z) : null, air = AIR.has(h.state), mine = AIR.has(me.state); M.look = null;
    still = stick || H.hold.down || H.hop.down ? 0 : still + dt;
    // ---- somebody has me: kick a little and wait for you
    if (me.held) { M.act = 'help'; go(Math.sin(t * 13), 0); post = 0; return out; }
    // ---- somebody has you: run into him, and if that does not help hold on and pull
    if (h.held && h.held !== 'cannon') { M.act = 'help'; const s = h.held.pos || h.pos; M.look = s; lost += dt; go(s.x - me.pos.x, s.z - me.pos.z); out.hold = me.grounded && lost > 1.1 && L < 7; return out; } lost = 0;
    // ---- you hold at a big thing, or the Contessa wants us to hold hands: I hold too, a third of a second later, also in mid swing
    { const big = H.hold.down && G.loot.placed.find(e => e.kind === 'ours' && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < G.loot.oursReach + .5 && Math.abs(e.pos.y - h.pos.y) < 2.6), W = G.day?.wish; if (big || H.hold.down && W?.id === 'visit' && W.n === 1) { both += dt; still = 0; push = post = 0; M.act = 'both'; M.look = big?.pos || h.pos; if (big) go(big.pos.x - me.pos.x, big.pos.z - me.pos.z); out.hold = both > .3 && both % 1.4 > .3; return out; } both = 0; }
    // ---- in the air: along with your stick, else towards you
    if (mine) { post = push = 0; M.act = 'ball'; if (dir) go(dir.x, dir.z); else if (L > 3) go(dx, dz, .6); if (G.day?.wish?.id === 'catch' && me.state !== 'swung' && air && h.state !== 'swung' && !me.grounded && L < 11 && (reel -= dt) <= 0) { out.hop = true; reel = .9; return out; } /* she wants to see us catch each other: I reach for you */ if (me.state !== 'swung' && air && stick && me.vel.y < -2 && me.pos.y - (G.physics.groundAt(me.pos.x, me.pos.y, me.pos.z, 4)?.point?.y ?? -99) < 1.2 && cool <= 0) { aim = target(h, dir); need = .7; post = .001; out.hold = true; } return out; }
    // ---- you are holding, and nothing big is there: I am the ball
    if (H.hold.down || h.planted) { still = 0; push = post = 0;
      M.act = 'ball'; if (dir) go(dir.x, dir.z); else go(-dz, dx); return out; }
    // ---- crane, merry-go-round, funicular: the Contessa wants it and you have come to it. I hold on, you come along
    { const W = G.day?.wish, toy = W?.at && ['crane', 'carousel', 'funicular'].includes(W.id), T = toy && !(W.id === 'funicular' && W.n) ? W.at : null; if (toy && (ride > 0 && me.mover || T && h.grounded && !stick && Math.hypot(T.x - h.pos.x, T.z - h.pos.z) < 7)) { M.act = 'post'; M.look = T; still = 0; const x = T ? T.x - me.pos.x : 0, z = T ? T.z - me.pos.z : 0; if (!me.mover && Math.hypot(x, z) > 1.1) { go(x, z, Math.hypot(x, z) > 3 ? 1 : .6); ride = .3; } else { ride += dt; out.hold = true; if (ride > 9) ride = 0; } return out; } ride = 0; }
    // ---- the cannon: stand beside it with empty hands, and it loads you
    const C = place('cannon'); if (h.held === 'cannon') { M.act = 'post'; load += dt; out.hold = load < 1.4; if (dir) go(dir.x, dir.z); return out; } if (C && still > .7 && still < 6 && cool <= 0 && Math.hypot(C.x - h.pos.x, C.z - h.pos.z) < 5 && h.grounded) { M.act = 'ready'; M.look = C; load = 0; if (Math.hypot(C.x - me.pos.x, C.z - me.pos.z) > 3) go(C.x - me.pos.x, C.z - me.pos.z); else out.hold = true; return out; }
    // ---- I am the post: wind up, turn towards your stick, let go. Without a stick I keep you turning for a while, then set you free gently
    if (post > 0) { post += dt; M.act = 'post'; if (dir) { const q = aim ? flat(aim.x - h.pos.x, aim.z - h.pos.z) : dir, same = q.x * dir.x + q.z * dir.z > .7; const u = same ? q : dir; go(u.x, u.z); M.look = aim; } const swung = D.swing?.on && D.swing.hub === me; if (!swung && post > .7) { post = 0; cool = .5; return out; }
      if (stick && post >= need || post > 3.2) { post = 0; cool = 1.1; thumb = 1; return out; } out.hold = true; return out; }
    // ---- you push the stick. Away from me, with the arm getting long: that means THROW ME
    if (stick && me.grounded) { const away = (h.wish.x * dx + h.wish.z * dz) / (L || 1), near = G.loot.placed.some(e => e.kind === 'ours' && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 7 && Math.abs(e.pos.y - h.pos.y) < 2 && ((e.pos.x - h.pos.x) * dir.x + (e.pos.z - h.pos.z) * dir.z) > 0), W = G.day?.wish, there = W?.at && Math.hypot(W.at.x - h.pos.x, W.at.z - h.pos.z) < 7 && Math.abs(W.at.y - h.pos.y) < 2;
      if (cool <= 0 && !near && !there && !me.sliding && !h.sliding && (h.grounded || h.state === 'hop')) { const blocked = Math.hypot(h.vel.x, h.vel.z) < 2.5; push += dt * (blocked ? 1.5 : away > .25 ? 1 : .4); /* you push and get nowhere, a wall, a rim: nothing says THROW ME louder */ if (push > .28) { M.act = 'ready'; M.look = aim = target(h, dir); if (push > (L > 3.4 ? .5 : .75) && (!C || Math.hypot(C.x - me.pos.x, C.z - me.pos.z) > 5)) { need = aim ? wind(Math.hypot(aim.x - h.pos.x, aim.z - h.pos.z)) : .95; post = .001; push = 0; out.hold = true; return out; } if (L < 4.5 && !blocked) return out; /* stand and let the arm grow */ if (blocked && L < 2.5) { go(-dir.x, -dir.z, .7); return out; } } } else push = Math.max(0, push - dt);
      if (M.act !== 'ready') M.act = thumb > 0 ? 'thumb' : 'follow'; if (L > 3) go(dx, dz, L > 5 ? 1 : .7); }
    // ---- you stand at a big thing and do not know what to do: I take hold first, in short pulls, never long enough to swing you
    else if (still > .8 && still < 25 && h.grounded && (M.look = G.loot.placed.find(e => e.kind === 'ours' && Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < G.loot.oursReach && Math.abs(e.pos.y - h.pos.y) < 2.5)?.pos || null)) { push = 0; M.act = 'both'; const q = M.look, x = q.x - me.pos.x, z = q.z - me.pos.z; if (Math.hypot(x, z) > 3) go(x, z); else out.hold = still % 2.8 < 2; return out; }
    // ---- you do nothing
    else { push = 0; if (L > 4.5) { M.act = 'follow'; go(dx, dz); } else if (still > .8 && (M.look = G.loot.placed.find(e => Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) < 3 && e.pos.y - h.pos.y > 2 && e.pos.y - h.pos.y < 12)?.pos || null)) { M.act = 'point'; if (L < 4) go(-dx || .1, -dz, .7); } /* it hangs right above you: I point at it and step back, so that you can be thrown */ else if (still > 2.2 && still < 6.5) { M.act = 'silly'; const w = t * 2.4; go(Math.cos(w) - dx * -.05, Math.sin(w) + dz * .05, .55); out.hop = (t % 1.7) < .1; } else { M.act = thumb > 0 ? 'thumb' : 'follow'; if (L < 1.3) go(-dx || .1, -dz, .5); } }
    // ---- no headway: another way, as a person would
    if (Math.hypot(out.world.x, out.world.z) > .5 && !out.hold) { if (!mark || mark.distanceTo(me.pos) > .8) { mark = me.pos.clone(); markT = t; } else if (t - markT > 1.2) { markT = t; dodge = .6; da = Math.random() * 6.283; } } else markT = t; if (dodge > 0) { dodge -= dt; out.world.x = Math.sin(da); out.world.z = Math.cos(da); out.hop = dodge > .4; }
    return out;
  }
  return M;
}
