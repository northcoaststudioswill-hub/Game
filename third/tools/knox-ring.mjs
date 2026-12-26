// A skater who can actually draw a ring: leans in as far as speed and radius ask for, instead of pointing along the tangent. (Knox)
// In the page: ringInput(c, R) -> input for one step. c = {x,z}. side is chosen from where she is heading.
export const ringSkater = () => { window.ringInput = (c, R) => { const P = G.player, T = P.tune, dx = P.pos.x - c.x, dz = P.pos.z - c.z, d = Math.hypot(dx, dz) || 1, v = Math.max(P.speed, 2), yaw = P.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), side = (dx * fz - dz * fx) > 0 ? -1 : 1, out = (dx * fx + dz * fz) / d;
  let L = v * v / (R * T.lateral) + (d - R) * .12 + out * .9; L = Math.max(-.6, Math.min(1, L)); const a = yaw + side * L * 1.72; return { world: { x: Math.sin(a), z: Math.cos(a) } }; }; };
