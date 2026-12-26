// WHOEVER FALLS INTO THE SEA AT THE SIDE (Esme) does not begin again: he stands on the last crest he had behind him, and everybody he woke is there with him. Plain numbers.
// He gains nothing by it: the crest always lies further UP the hill than the place where he went in. Only the last edge is the end.
export const BACK = { wide: 105, away: 13, level: .24 };       // so far from the middle of the mountain at most; so far from any stone at least; a step as level as this (m on 4 m) is as good as a crest
export function lastCrest(x, z, height, stones = [], level = BACK.level) {
  const X = Math.max(-BACK.wide, Math.min(BACK.wide, x)); let best = null;
  for (const k of [0, 14, -14, 28, -28]) { const u = X - Math.sign(X || 1) * Math.abs(k) + (Math.abs(X) < 30 ? k : 0); let y1 = height(u, z), y0 = height(u, z - 2); for (let q = z + 2; q < 0; q += 2) { const y = height(u, q); if ((y1 > y0 && y1 >= y || Math.abs(y - y0) < level) && q - 2 > z + 6) { const c = q - 2; if (!stones.some(s => Math.hypot(s.x - u, s.z - c) < BACK.away + s.r) && y1 > 4) { if (!best || c < best.z - 25) best = { x: u, z: c, y: y1 }; break; } } y0 = y1; y1 = y; } }
  if ((!best || best.z - z > 110) && level < .7) { const soft = lastCrest(x, z, height, stones, level + .2); if (!best || soft.z < best.z) best = soft; }   /* no crest near by: a gentle place will do */
  return best || { x: 0, z: 0, y: height(0, 0) };
}
export function setBack(S, stones) {
  const b = S.body, h = S.her, c = lastCrest(b.p.x, Math.min(0, b.p.z), S.land.height, stones), f = Math.atan2(-c.x * .35, -60); b.p.x = c.x; b.p.y = c.y; b.p.z = c.z; b.v.x = Math.sin(f) * 3; b.v.y = 0; b.v.z = Math.cos(f) * 3; b.speed = 3; b.face = f; b.ground = true; b.air = b.slide = b.tumble = 0;
  h.planted = false; h.T = 0; h.grabs = 0; h.used = false; h.v.x = h.v.y = h.v.z = 0; const m = h.show, sx = Math.sin(f), cz = Math.cos(f); if (m) { m.p.x = c.x + sx * 9; m.p.y = c.y + 6.5; m.p.z = c.z + cz * 9; m.v.x = m.v.y = m.v.z = 0; m.yaw = f; m.bank = m.pitch = m.roll = m.joy = m.worry = 0; m.still = 0; h.p.x = m.p.x; h.p.y = m.p.y; h.p.z = m.p.z; } else { h.p.x = c.x + sx * 6; h.p.y = c.y + 9; h.p.z = c.z + cz * 6; }
  S.hold = false; S.good = 0; S.sea = 0; S.end = false; S.backs = (S.backs || 0) + 1; return c;
}
