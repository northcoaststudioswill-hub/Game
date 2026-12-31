// The one water function of HIGH TIDE. Boat, buoys and picture all ask the same one: tide.js calls height(), sea.js pastes GLSL into its vertex shader. (Pip)
// st = { level, t, rings: [{x, z, r, a}] } at most RINGS of them. r = how far it has run, a = how high its crest is, in metres.
export const RINGS = 8, WIDTH = 2.7;
export function height(st, x, z) {
  let h = st.level + (Math.sin(x * .13 + st.t * 1.1) * .16 + Math.sin(z * .17 - st.t * 1.4 + x * .05) * .14 + Math.sin((x + z) * .31 + st.t * 2.1) * .06) * (st.calm ?? 1);
  for (const w of st.rings) { const d = (Math.hypot(x - w.x, z - w.z) - w.r) / WIDTH; if (d > -4 && d < 4) h += w.a * (Math.exp(-d * d) - .32 * Math.exp(-(d + 1.7) * (d + 1.7))); }
  return h;
}
// uniform float uLevel, uTime; uniform vec4 uRing[8] = (x, z, r, a), a = 0 when unused. seaCrest is 0..1, for foam
export const GLSL = `
uniform float uLevel, uTime, uCalm; uniform vec4 uRing[8];   // uCalm: 1 always, near 0 while the sea holds its breath (tide.js hangs it in)
float seaHeight(vec2 p, out float crest) {
  float h = uLevel + (sin(p.x * .13 + uTime * 1.1) * .16 + sin(p.y * .17 - uTime * 1.4 + p.x * .05) * .14 + sin((p.x + p.y) * .31 + uTime * 2.1) * .06) * uCalm; crest = 0.;
  for (int i = 0; i < 8; i++) { vec4 w = uRing[i]; if (w.w > 0.) { float d = (length(p - w.xy) - w.z) / 2.7, e = exp(-d * d); h += w.w * (e - .32 * exp(-(d + 1.7) * (d + 1.7))); crest = max(crest, e * min(1., w.w)); } }
  return h;
}`;
// the slope of the same water, for the light on it (Otto): needs GLSL above it. The numbers are the ones of seaHeight, derived; change both together
export const SLOPE = `
vec2 seaSlope(vec2 p) {
  float a = cos(p.x * .13 + uTime * 1.1) * .16, b = cos(p.y * .17 - uTime * 1.4 + p.x * .05) * .14, c = cos((p.x + p.y) * .31 + uTime * 2.1) * .06; vec2 o = vec2(a * .13 + b * .05 + c * .31, b * .17 + c * .31) * uCalm;
  for (int i = 0; i < 8; i++) { vec4 w = uRing[i]; if (w.w > 0.) { vec2 q = p - w.xy; float l = max(length(q), .01), d = (l - w.z) / 2.7; if (abs(d) < 4.) o += q / l * w.w * (-2. * d * exp(-d * d) + .64 * (d + 1.7) * exp(-(d + 1.7) * (d + 1.7))) / 2.7; } }
  return o;
}`;
