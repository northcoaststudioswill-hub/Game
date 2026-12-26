// STUB by Leader: the ground as one plain function. Moss replaces this, from Juno's flight numbers.
const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) { const X = Math.floor(x), Z = Math.floor(z), f = x - X, g = z - Z, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(X, Z) * (1 - u) + h2(X + 1, Z) * u) * (1 - v) + (h2(X, Z + 1) * (1 - u) + h2(X + 1, Z + 1) * u) * v; }
export function height(x, z) { const w = Math.abs(x) / 1500; return 600 + z * .012 + noise(x / 420, z / 420) * 90 + noise(x / 130, z / 130) * 26 + w * w * 260; }
