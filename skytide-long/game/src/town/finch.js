// FINCH AT HOME (Pip). As soon as the Rigging is done he stands at Bru's table, where a loaf has lain for him the whole time. He eats, he looks at her, and he is a little too long for every chair.
// The first time one comes near the two of them, one hears how she says hello (words.js BETWEEN: bru, finch). After that he talks like everybody else.
import { onePiece } from '../art/onepiece.js'; const one = f => { onePiece(f.group); return f; };   // fourteen pieces in one draw a material (Hana)
import * as THREE from 'three';
import { createFinch } from '../chars/finch.js';
import { createBubble } from './bubble.js';
import * as W from './words.js';
// HE COMES HOME (Hana): the first time back from the Rigging he stands beside Tolly on the pier, sees his own chimney, and is off, long steps, up the market, over the bridge. No scene, nobody is held; if one falls behind he turns round and waves, but not for long: he is hungry. Whoever follows arrives in the middle of 'You're thin.'
const CHIMNEY = ["That's our chimney.", 'Why is there a ship on it?'], ROAD = [[6, 56], [3.5, 44], [1, 30], [1.6, 14], [1.4, 2], [5, -3.4], [13.5, -5.5], [24.5, -5.5], [31.7, -5]];
export default function (K, G, plan) {
  const at = new THREE.Vector3(31.7, 9, -5), yaw = 2.2; K.entity({ type: 'townfinch', pos: at.toArray() });
  G.spawners.townfinch = () => {
    const o = new THREE.Group(); o.position.copy(at); const me = { pos: at, top: 2.75, r: .5 }; let road = -1, wait = 0, lost = 0, sp = 0, f = null, bub = null, near = 0, quiet = 0, talkT = 0, script = null, step = 0, t = 0, turn = yaw;
    const home = () => { if (f || !G.town?.done('rigging')) return; const g = G.physics?.groundAt?.(at.x, at.y + 1.5, at.z, 4)?.point.y; if (g !== undefined) at.y = o.position.y = g; f = one(createFinch(G)); f.pose('stand').snap(); f.group.rotation.y = yaw; o.add(f.group); f.lamp.visible = false; bub = createBubble(G); };
    const open = (l, sec) => { bub.open(me, l, 'Finch'); talkT = sec; G.events.emit('town:talk', { id: 'finch', lines: l }); }, off = G.events.on('town:clear', home), off2 = G.events.on('town:talk', e => { if (e.id === 'bru' && !script) quiet = Math.max(quiet, 5); });
    if (!G.town?.done('rigging') && G.town?.from === 'rigging' && G.save.data.levels?.rigging?.done) { const s = plan.BACK.rigging.pos; f = one(createFinch(G)); f.pose('stand').snap(); f.lamp.visible = false; o.add(f.group); bub = createBubble(G); road = 0; wait = 3.6; me.pos = new THREE.Vector3(s[0] - .1, 2, s[2] - 3.3); o.position.copy(me.pos); turn = Math.atan2(31 - me.pos.x, -8 - me.pos.z); } else home();
    return { object: o, dispose() { off?.(); off2?.(); f?.dispose(); bub?.dispose?.(); }, frame(dt, real) {
      if (!f) return; dt = dt || 0; t += dt; quiet -= dt; const P = G.player.pos, dx = P.x - at.x, dz = P.z - at.z, d = Math.hypot(dx, dz), play = G.game.state === 'playing', close = play && road < 0 && d < 4.6 && Math.abs(P.y - at.y) < 1.6 && G.player.grounded;
      { const b = G.TOWNFOLK?.get?.('bru'); if (b) b.quiet = !!script || bub.on; }   // never two bubbles one over the other
      if (road >= 0) { const M = me.pos, px = P.x - M.x, pz = P.z - M.z, D = Math.hypot(px, pz); let v = 0, face = Math.atan2(px, pz); if (play) wait -= dt;
        if (!lost && play && wait < 2.9) { lost = 1e-6; f.pose('call'); bub.open(me, CHIMNEY, 'Finch'); talkT = 3; G.events.emit('town:talk', { id: 'finch', lines: CHIMNEY }); }
        if (wait > 0) face = Math.atan2(31 - M.x, -8 - M.z); else if (play) { const far = D > 15 && lost < 3.2; lost = D > 15 ? lost + dt : 1e-6; const [x, z] = ROAD[road], dx = x - M.x, dz = z - M.z, L = Math.hypot(dx, dz); if (far) f.pose('wave'); else { f.pose('stand'); v = Math.min(10.4, Math.max(7.6, 12.5 - D * .35)); face = Math.atan2(dx, dz); if (L < .5) { if (++road >= ROAD.length) { road = -1; f.stride = 0; at.y = M.y; me.pos = at; o.position.copy(at); bub.close(); quiet = 0; f.frame(dt); return; } } else { const m = Math.min(L, sp * dt); M.x += dx / L * m; M.z += dz / L * m; } } if (D > 60 && lost > 6) { M.copy(at); road = ROAD.length - 1; } }
        sp += (v - sp) * Math.min(1, dt * 6); const y = G.physics?.groundAt?.(M.x, M.y + 1.4, M.z, 4)?.point.y; if (y !== undefined) M.y += (y - M.y) * Math.min(1, dt * 18); o.position.copy(M); turn += Math.atan2(Math.sin(face - turn), Math.cos(face - turn)) * (1 - Math.exp(-9 * dt)); f.group.rotation.y = turn; f.stride = sp; f.frame(dt); f.lamp.visible = false; if (bub.on) { bub.frame(real ?? dt); if ((talkT -= dt) <= 0) bub.close(); } return; }
      const to = d < 9 ? Math.atan2(dx, dz) : yaw, e = Math.atan2(Math.sin(to - turn), Math.cos(to - turn)); turn += e * (1 - Math.exp(-5 * dt)); f.group.rotation.y = turn; f.look(d < 9 ? THREE.MathUtils.clamp(e, -1, 1) : 0, 0); f.frame(dt); f.lamp.visible = false;
      if (bub.on) { bub.frame(real ?? dt); if ((talkT -= dt) <= 0) { bub.close(); quiet = Math.max(quiet, .3); } }
      if (script) { if ((step -= dt) > 0) return; const l = script.shift(); if (!l) { script = null; quiet = 3; return; } if (l[0] === 'finch') { f.pose('shy'); open([l[1]], 2.2); } else { bub.close(); const w = G.TOWNFOLK; w?.say?.('bru', [l[1]], 2, 'Bru'); G.events.emit('town:talk', { id: 'bru', lines: [l[1]] }); if (l[1] === 'Sit.') f.pose('cheer'); } step = 2.3; return; }
      near = close ? near + dt : 0; if (!close && d > 7) { f.pose('stand'); } const D = G.save.data.town ??= {}, H = (D.heard ??= {}).finch ??= [];
      if (near > .15 && quiet <= 0 && !bub.on) { quiet = 9; if (!H.includes('hello')) { H.push('hello'); script = W.BETWEEN.find(b => b.at.includes('finch'))?.say.slice() || []; step = 0; return; } const r = W.talk('finch', W.stateOf(G), 'come'); f.pose('stand'); if (r?.say) open(r.say, 4.2); }
      if (!close && bub.on && d > 9) bub.close();
    } };
  };
}
