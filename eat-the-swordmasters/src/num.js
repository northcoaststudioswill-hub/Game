// arithmetic shared by files that must not load three.js
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, k) => a + (b - a) * k,
  damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
