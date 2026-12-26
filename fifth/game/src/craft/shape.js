// Where the wings are (Pip). Plain numbers, so that flight, skim and picture all speak of the same wing tip. Metres, forward is -z.
export const ROOT = { x: .5, y: .3, z: -.35 }, TIP = { x: 5, y: .52, z: -.2 }, SWEEP = 1.02, WHEEL = -.9;   // SWEEP: how far (radians) the wings go back when folded. WHEEL: lowest point of the wheels
// side -1 left, 1 right; folded 0..1; out {x, y, z} in the glider's own frame
export function tip(side, folded, out) { const a = folded * SWEEP, c = Math.cos(a), s = Math.sin(a), dx = TIP.x - ROOT.x, dz = TIP.z - ROOT.z; out.x = side * (ROOT.x + dx * c - dz * s); out.y = TIP.y - folded * .12; out.z = ROOT.z + dx * s + dz * c; return out; }
