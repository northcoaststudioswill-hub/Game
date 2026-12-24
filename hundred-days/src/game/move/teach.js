/**
 * Tamsin shows her: one short run, if she's asked. Cloth, a bar, a wall, in that order, each done first by somebody who
 * is enjoying it. Nothing depends on it, and it can be walked away from.
 *
 * What Tamsin does is a run that was kept (teach-runs.js), the way Ilse's own are (recorder.js).
 */
import * as THREE from 'three';
import { CAST } from '../cast.js';
import { TAUGHT } from './teach-runs.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** from: where they wait for her; kinds: what she has to have done; end: or where she has to have got to. */
const PARTS = [
  { id: 'cloth', from: [4.0, 18.9], kinds: ['bounce'], end: [8.4, 9.6], say: 'You don’t jump ON it. You jump like it’s not there. Then it is!', how: 'Jump off the roof, at the stall', done: 'Perrin’s seen us. It’s fine. He only says it.' },
  { id: 'bar', from: [7.4, 11.9], kinds: ['bar', 'fly'], end: [3.8, 6.6], say: 'Now the rug bar. Run at it, jump, and hang on. Let go when you’re going UP.', how: 'Run, jump and hold {leap}. Let go to fly', done: 'You went miles! You went nearly as far as me!' },
  { id: 'wall', from: [-26.9, 1.7], kinds: ['wall'], end: [-37, 0.6], say: 'This is the best one. You run at the wall like you’ve changed your mind.', how: 'Run along the wall and hold {leap}. Let go to kick off', done: 'That’s all of it. That’s everything I know. …I’ll have thought of something else by Thursday.' },
];

export class Teach {
  constructor(high) { this.H = high; this.G = high.G; }
  options(c, ui) {
    const G = this.G, S = this.H.S, C = G.campaign; if (!G.action.enabled || c.dna.id !== CAST.tamsin.id || (this.H.run && !this.H.run.perch) || S.taught || G.day < 2 || (G.loop?.again && G.loop.D.seen.taught) || G.hour < 6.4 || G.hour > 18.5 || G.room || C.upcoming().some((u) => u.h - G.hour < 1) || C.atWinding() || G.errands.race || !TAUGHT.cloth || G.still.near(V(-38, 0, 0)) < 3) return [];
    return [['How do you get about so fast?', () => { ui.say(c, 'I’ll show you! It’s three things. It’s not even three. Come ON.'); G.dialogChoice([['Show me', () => { G.closeDialog(); this.begin(c); }], ['Another time', () => { ui.say(c, 'It’s all right. I’ll be doing it anyway.'); ui.refresh(); }]]); }]];
  }
  begin(c) {
    const G = this.G, H = this.H, P = G.player, M = P.move, L = M.lines, A = H.F; H.cancel(); H._ready(); let i = 0, phase = 'wait', g = null, u = 0, t = 0, drop = null, off = null, got = false, walk = null, idle = 0; const at = (q) => V(q[0], q[1] > 14 ? A.floor(q[0], q[1], 40) : 0, q[1]);
    const ghost = (id) => { L.all['teach'] = TAUGHT[id]; const r = L.ghost('teach'); delete L.all.teach; return r; };
    const say = (s) => { G.toast(`Tamsin: “${s}”`, { now: true }); G.sound.voice(c.dna.seed, 4, 0.08); };
    const end = (how) => { off?.(); off = null; H.run = null; H.hud(null); if (drop) drop(c.body.pos.y < 0.3); if (!c.stopped) c.release(); if (how) { H.S.taught = 1; if (G.loop) { G.loop.D.seen.taught ||= G.loop.life; G.loop.save(); } G.bond(c, 3, 'race'); G.toast(`Tamsin: “${PARTS.at(-1).done}”`); G.later(3200, () => G.toast('There are little brass plates about, with a wing on. <b>That’s where the good ways start.</b>')); G.save(); } };
    const place = () => { const q = PARTS[i]; g = ghost(q.id); u = 0; phase = 'wait'; got = false; const s = g ? g.at(0).pos : at(q.from); drop ||= H._lift(c, s.clone(), 0); c.body.pos.copy(s); c.env.surfaceY = s.y; c.env.loose = 0; c.body.play('idle', { fade: 0.2 }); H.run.mark = c.pos; };
    H.run = {
      name: 'Tamsin', mark: null, task: 'Go with Tamsin, who is showing you the way she goes.', lines: true,
      prompt: () => null,
      update: (dt, ctx) => {
        t += dt; G.hour -= ctx.gameDt * 0.5; const q = PARTS[i], p = P.pos, B = c.body, d = B.pos.distanceTo(p); idle = P.moving || M.mode ? 0 : idle + dt; if (idle > 40 || t > 240 || flat(p, B.pos) > 52) { say('I’ll be about, then!'); end(false); return; }
        if (walk) { walk.k += dt * (d > 13 ? 0.5 : 1); H._follow(c, walk.T, walk.k); if (walk.k >= walk.T.time) { walk = null; place(); } H.hud({ title: 'After Tamsin', text: i === 2 ? 'Across the plaza, to the west street' : 'Round to the front', frac: 1 }); return; }
        if (phase === 'wait') { B.yaw += Math.atan2(Math.sin(Math.atan2(p.x - B.pos.x, p.z - B.pos.z) - B.yaw), Math.cos(Math.atan2(p.x - B.pos.x, p.z - B.pos.z) - B.yaw)) * Math.min(1, dt * 5); H.hud({ title: 'Tamsin', text: 'Go over to them', frac: (i + 0.0) / 3 }); if (d < 4.2) { say(q.say); phase = 'ready'; u = -1.5; } } else if (phase === 'ready') { u += dt; if (u >= 0) { phase = 'show'; u = 0; } } else if (phase === 'show') { u += dt; const o = g.drive(B, u); c.env.surfaceY = o.loose ? c.env.surfaceY : o.floor; H.hud({ title: 'Watch', text: q.how, frac: 1 - u / g.time }); if (o.done) { phase = 'you'; B.play('idle', { fade: 0.3 }); B.anim.base.speed = 1; c.env.loose = 0; c.env.surfaceY = B.pos.y; } } else if (phase === 'you') {
          H.hud({ title: 'Now you', text: q.how, frac: (i + 0.5) / 3 }); H.run.mark = null; B.yaw = Math.atan2(p.x - B.pos.x, p.z - B.pos.z); const there = flat(p, V(q.end[0], 0, q.end[1])) < 2.6 && !M.mode && p.y < 1.2; if ((got && !M.mode) || there) { if (i === 2) { end(true); return; } if (got) say(q.done); i++; const s = ghost(PARTS[i].id)?.at(0).pos || at(PARTS[i].from); const way = G.world.path(V(B.pos.x, 0, B.pos.z), V(s.x, 0, s.z)).map((w) => [w.x, w.z, 0, 0]); walk = { k: -0.8, T: H._track(way, V(B.pos.x, 0, B.pos.z)) }; }
        }
      },
      stop: () => { off?.(); off = null; H.hud(null); if (drop) drop(); drop = null; },
    };
    off = M.on('move', (e) => { if (phase === 'you' && PARTS[i].kinds.includes(e.kind)) got = true; });
    G.fadeOut(() => { const s = V(5.2, 0, 21.4); s.y = A.floor(s.x, s.z, 40); P.state = 'free'; M.reset(); P.body.pos.copy(s); M.aloft = true; P.body.yaw = Math.PI; G.cam.yaw = 0; G.cam.cur = null; place(); });
  }
}
