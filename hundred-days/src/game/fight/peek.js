/** Test bench for the clips (tools/strip.cjs): holds somebody at any moment of one, with what they'd have in their hands. */
import { Grip } from './arms.js';
export function peek(G, arms) {
  const P = G.player, B = P.body; P.state = 'peek'; for (const g of G._grips || []) g.drop(); G._grips = arms.map((a) => new Grip(B, a, 'R', a === 'back' ? null : undefined));
  return (name, t) => { if (B.anim.base.name !== name) B.play(name, { fade: 0 }); B.anim.base.speed = 0; B.anim.base.t = t; };
}
