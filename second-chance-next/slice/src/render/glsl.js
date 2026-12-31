/* RENDER: the shader words everything shares. Pictures read inside a loop name their size (textureLod): some Windows drivers take minutes over it otherwise.
   NOISE has no uniforms; LIGHT is lamps, shadows, bounced light, near darkness and rain cover. */
export const NL = 8;          /* lamps that can reach one picture at once, on every tier */

export const NOISE = `
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = vec2(0, 1);
  return mix(mix(mix(h31(i), h31(i + a.yxx), f.x), mix(h31(i + a.xyx), h31(i + a.yyx), f.x), f.y), mix(mix(h31(i + a.xxy), h31(i + a.yxy), f.x), mix(h31(i + a.xyy), h31(i + a.yyy), f.x), f.y), f.z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }`;

/* uLP xyz where, w how far. uLD xyz which way, w cosine of the edge. uLC rgb, w 1 if its colour is kept (neon). uLS x cosine where the edge
   begins to soften, y light that spills round it close by, z flatness (a witness sees as well at ten metres as at two), w softness of its shadow.
   uLT static tile corner xy (x -1: none), dynamic tile corner zw */
export const LIGHT = `
uniform vec4 uLP[${NL}], uLD[${NL}], uLC[${NL}], uLS[${NL}], uLT[${NL}]; uniform mat4 uLM[${NL}]; uniform int uLN;
uniform highp sampler2DShadow tShS, tShD; uniform vec4 uSh;   /* tile size in each atlas, texel in each */
uniform highp sampler3D tGI, tSDF; uniform vec4 uGi0, uGi1;   /* corner and 1/size of the light volume; w of uGi0 how strong, w of uGi1 one if there is one */
uniform vec4 uSd0, uSd1; uniform sampler2D tCover; uniform vec4 uCov, uCov2; uniform float uTime, uRain;
float lampK(int i, vec3 P, out vec3 L, out float q){
  vec3 d = uLP[i].xyz - P; float r2 = dot(d, d); q = sqrt(r2) + 1e-4; L = d / q; float a = q / uLP[i].w; if (a >= 1.) return 0.; a *= a; float w = 1. - a * a; w *= w;
  float c = -dot(L, uLD[i].xyz), k = smoothstep(uLD[i].w, uLS[i].x, c); k = max(k, uLS[i].y * smoothstep(2.6, .3, q)); return w * k / mix(r2 + .32, 15. + r2 * .07, uLS[i].z); }
float shT(highp sampler2DShadow t, vec2 c, vec3 q, vec2 o, float size, float px){ vec2 m = clamp(q.xy + o, vec2(px * 1.5 / size), vec2(1. - px * 1.5 / size)); return textureLod(t, vec3(c + m * size, q.z), 0.); }
/* one lamp's shadow. nz turns the pattern from pixel to pixel; TAPS is a tier's choice. Far from what throws it the edge is wide, close it is sharp */
float shadow(int i, vec3 P, vec3 N, float q, float nz){
  if (uLT[i].x < -.5) return 1.; vec4 s = uLM[i] * vec4(P + N * (.012 + q * .0032), 1.); if (s.w < .05) return 1.; vec3 p = s.xyz / s.w; if (any(greaterThan(abs(p.xy - .5), vec2(.5)))) return 1.; p.z -= .00035;
  float a0 = nz * 6.2832, R = uLS[i].w * (.0016 + .0022 * q / uLP[i].w), o = 0., far = 0.;
#if TAPS > 6
  vec2 e = vec2(cos(a0), sin(a0)) * R * 3.; float zb = p.z - .012 / max(q, 1.); vec3 pb = vec3(p.xy, zb); far = 4. - shT(tShS, uLT[i].xy, pb, e, uSh.x, uSh.z) - shT(tShS, uLT[i].xy, pb, -e, uSh.x, uSh.z) - shT(tShS, uLT[i].xy, pb, e.yx * vec2(-1, 1), uSh.x, uSh.z) - shT(tShS, uLT[i].xy, pb, e.yx * vec2(1, -1), uSh.x, uSh.z); R *= 1. + far * .55;
#endif
  for (int k = 0; k < TAPS; k++) { float f = (float(k) + .5) / float(TAPS), a = a0 + float(k) * 2.39996; vec2 u = vec2(cos(a), sin(a)) * sqrt(f) * R; float v = shT(tShS, uLT[i].xy, p, u, uSh.x, uSh.z); if (uLT[i].z > -.5) v = min(v, shT(tShD, uLT[i].zw, p, u * .8, uSh.y, uSh.w)); o += v; }
  return o / float(TAPS); }
float shadow1(int i, vec3 P){ if (uLT[i].x < -.5) return 1.; vec4 s = uLM[i] * vec4(P, 1.); if (s.w < .05) return 1.; vec3 p = s.xyz / s.w; if (any(greaterThan(abs(p.xy - .5), vec2(.5)))) return 1.; float v = shT(tShS, uLT[i].xy, p, vec2(0.), uSh.x, uSh.z); if (uLT[i].z > -.5) v = min(v, shT(tShD, uLT[i].zw, p, vec2(0.), uSh.y, uSh.w)); return v; }
/* bounced light: lower half of the volume is white lamps and sky, upper half is neon. xyz direction times amount, w amount */
vec4 giAt(vec3 P, float half_){ vec3 u = clamp((P - uGi0.xyz) * uGi1.xyz, vec3(.004), vec3(.996)); u.y = clamp(u.y, .035, .965) * .5 + half_ * .5; return textureLod(tGI, u.xzy, 0.); }
float giE(vec4 g, vec3 N){ return max(g.w + 2. * dot(g.xyz, N), g.w * .12); }
/* near darkness, from how far the nearest solid thing is */
float sdf(vec3 P){ return textureLod(tSDF, clamp((P - uSd0.xyz) * uSd1.xyz, 0., 1.).xzy, 0.).r * 2.; }
float nearDark(vec3 P, vec3 N){
#if TAPS > 3
  float o = 0.; o += max(0., .16 - sdf(P + N * .16)) * 2.6; o += max(0., .42 - sdf(P + N * .42)) * .95; o += max(0., 1. - sdf(P + N)) * .30; return clamp(1. - o, .12, 1.);
#else
  return clamp(1. - max(0., .35 - sdf(P + N * .35)) * 1.9, .15, 1.);
#endif
}
/* how open to the rain this place is: 0 under a roof. Seen from straight above, once */
float open(vec3 P){ vec2 u = (P.xz - uCov.xy) * uCov.zw; if (any(greaterThan(abs(u - .5), vec2(.5)))) return 1.; float h = uCov2.x - textureLod(tCover, u, 0.).r * uCov2.y; return 1. - step(P.y + .12, h); }
float roofAt(vec2 p){ vec2 u = (p - uCov.xy) * uCov.zw; if (any(greaterThan(abs(u - .5), vec2(.5)))) return 0.; return uCov2.x - textureLod(tCover, u, 0.).r * uCov2.y; }`;

/* the glow of lamps in wet air, summed on paper instead of in steps: phones, and every reflection */
export const AIR = `
void airglow(vec3 A, vec3 P, inout vec3 W, inout vec3 K, float dens){ vec3 d = P - A; float len = length(d) + 1e-3; d /= len;
  for (int i = 0; i < ${NL}; i++) { if (i >= uLN) break; vec3 q = uLP[i].xyz - A; float b = dot(q, d), h = sqrt(max(dot(q, q) - b * b, .02)); if (h > uLP[i].w) continue; float s = (atan((len - b) / h) + atan(b / h)) / h; vec3 c = A + d * clamp(b + h * .4, 0., len), L; float r; float k = lampK(i, c, L, r) * (r * r + .32); vec3 e = uLC[i].rgb * s * (.12 + .88 * min(k, 1.)) * smoothstep(1., .2, h / uLP[i].w) * dens * (1. - uLS[i].z); if (uLC[i].w > .5) K += e * .25; else W += e * .8; } }`;
