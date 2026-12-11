// NPC LIFE: the small things that make a standing character read as alive. Shared by the story NPCs
// (js/entities.js: Moe, Cal) and the locals (js/locals.js: Nana, Glint, Puddle...):
//   - they turn to Kip smoothly when he's near (they used to snap round in one frame), and back to
//     where they were facing when he leaves
//   - they breathe (a slow squash and stretch, each on their own phase)
//   - a little hop and head-tilt hello when Kip rolls up (once per approach)
//   - on their own lines in a conversation they bounce with the words; on Kip's they nod
import { clamp, damp } from './util.js';

const TAU = Math.PI * 2;
export const wrapPi = (a) => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
// ease an angle toward a target along the short way round
export function turnTo(cur, want, dt, rate) { return cur + wrapPi(want - cur) * (1 - Math.exp(-rate * dt)); }

// per-frame state for one NPC: n.p (feet), n.g (root group), n.name. Returns what the caller may use:
// { d: distance to Kip, want: yaw to face Kip, talk: 0..1 speaking weight, listen: 0..1, greet: 0..1 hop }
export function npcLife(n, g, dt, t) {
  const P = g.player.pos, L = n.life || (n.life = { talk: 0, listen: 0, greet: 0, near: false, cd: 0, ph: (n.p.x * 0.37 + n.p.z * 0.11) % TAU, home: n.g.rotation.y, sy: n.g.scale.y, sx: n.g.scale.x, sz: n.g.scale.z });
  const d = Math.hypot(P.x - n.p.x, P.z - n.p.z), want = Math.atan2(P.x - n.p.x, P.z - n.p.z);
  const line = g.dlg?.lines?.[g.dlg.i], who = line?.[0];
  const speaking = !!who && (who === n.name || who.split(' ')[0] === n.name.split(' ')[0]); // 'Moe' or 'Moe Grubbins'
  const inTalk = !!g.dlg && d < 7;
  L.talk = damp(L.talk, speaking && inTalk ? 1 : 0, 8, dt);
  L.listen = damp(L.listen, inTalk && !speaking ? 1 : 0, 6, dt);
  // hello: Kip comes within 6 m (after being away past 9), at most every 20 s
  L.cd = Math.max(0, L.cd - dt);
  if (!L.near && d < 6 && L.cd <= 0 && !g.dlg) { L.near = true; L.greetT = 0; L.cd = 20; }
  if (d > 9) L.near = false;
  if (L.greetT !== undefined) { L.greetT += dt; if (L.greetT > 0.7) L.greetT = undefined; }
  L.greet = L.greetT !== undefined ? Math.sin(clamp(L.greetT / 0.7, 0, 1) * Math.PI) : 0;
  return { d, want, talk: L.talk, listen: L.listen, greet: L.greet, ph: L.ph, L };
}

// breathing and the talking bounce, as a scale on a mesh or group (base scale kept in L)
export function breathe(obj, L, t, talk, amp = 0.018) {
  const s = 1 + Math.sin(t * 1.7 + L.ph) * amp + talk * Math.abs(Math.sin(t * 9 + L.ph)) * 0.035;
  obj.scale.set(L.sx * (1 - (s - 1) * 0.5), L.sy * s, L.sz * (1 - (s - 1) * 0.5));
}
