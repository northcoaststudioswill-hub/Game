// One small picture with four kinds of noise that repeats without a seam. R soft clouds, G ridges, B cells, A fine grain.
import * as THREE from 'three';
export function bakeNoise(n = 256, fine = 2) {
  const h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const val = (x, y, p, s) => {
    const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = q => ((q % p) + p) % p;
    return (h(w(X), w(Y), s) * (1 - u) + h(w(X + 1), w(Y), s) * u) * (1 - v) + (h(w(X), w(Y + 1), s) * (1 - u) + h(w(X + 1), w(Y + 1), s) * u) * v;
  };
  const px = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, k = (y * n + x) * 4;
    let a = 0, b = 0, s = 0, w = .5, r = 0, rw = .5;
    for (let o = 0, p = 4; o < 5; o++, p *= 2) { const q = val(u * p, v * p, p, o); a += q * w; s += w; r += (1 - Math.abs(q * 2 - 1)) * rw; w *= .5; rw *= .5; }
    a /= s;
    let c = 9;
    const P = 12, cx = Math.floor(u * P), cy = Math.floor(v * P);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = ((cx + i) % P + P) % P, Y = ((cy + j) % P + P) % P, dx = cx + i + h(X, Y, 21) - u * P, dy = cy + j + h(X, Y, 22) - v * P; c = Math.min(c, Math.hypot(dx, dy)); }
    px[k] = Math.max(0, Math.min(255, ((a - .5) * 1.7 + .5) * 255));
    px[k + 1] = Math.max(0, Math.min(255, r * 255));
    px[k + 2] = Math.min(255, c * 200);
    px[k + 3] = (val(u * 64, v * 64, 64, 31) * .6 + val(u * 128, v * 128, 128, 32) * .4) * 255;
    b++;
  }
  const t = new THREE.DataTexture(px, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = fine;
  t.needsUpdate = true;
  return t;
}
