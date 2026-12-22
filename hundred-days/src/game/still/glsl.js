/**
 * How the Stillness looks, in the shaders everything shares. Nothing is laid over the picture: the stone itself loses its
 * colour. What is still is unpainted, like the back of a stage flat: matte, pale, without a lamp or a shine, and it
 * keeps its shape and its shadows. The edge is a rim of frost-grey dust that creeps up from the ground.
 *
 * uStill     how far in the edge is (metres), one over the map's width, how high the bare sky has come, on
 * uStillMe   the little that goes on round Ilse while she is in there: x, z, radius
 * uStillMap  field.js
 * look.js puts STILL into every material that has haze, and calls `lhdStill` and `stillPaint`.
 */
export const UNIFORMS = { uStill: { value: { x: 400, y: 1 / 300, z: 0, w: 0 } }, uStillMe: { value: { x: 0, y: 0, z: 0, w: 0 } }, uStillMap: { value: null } };

/** For vertex shaders: true where nothing sways. */
export const STILL_VERT = /* glsl */`
uniform sampler2D uStillMap; uniform vec4 uStill, uStillMe;
bool stopped(vec2 p) { return uStill.w > 0.5 && textureLod(uStillMap, p * uStill.y + 0.5, 0.0).r > uStill.x && distance(p, uStillMe.xy) > uStillMe.z; }`;

export const STILL = /* glsl */`
uniform sampler2D uStillMap; uniform vec4 uStill, uStillMe;
float stHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float stNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(stHash(i), stHash(i + vec2(1, 0)), f.x), mix(stHash(i + vec2(0, 1)), stHash(i + vec2(1, 1)), f.x), f.y); }
// x: how still, 0..1.  y: the dust along the edge
vec2 lhdStill(vec3 p) {
  if (uStill.w < 0.5) return vec2(0.0);
  float f = textureLod(uStillMap, p.xz * uStill.y + 0.5, 0.0).r - uStill.x; // metres past the edge
  if (f < -9.0) return vec2(0.0);
  vec2 q = p.xz + vec2(p.y * 0.71, p.y * 0.53);
  float n = f < 9.0 ? (stNoise(q * 0.85) - 0.5) * 3.0 + (stNoise(q * 3.1) - 0.5) * 1.3 : 0.0;
  f += n - max(p.y, 0.0) * 0.11; // it comes up from the ground: roofs last
  float s = smoothstep(-0.55, 0.55, f), dust = smoothstep(-7.5, -0.4, f) * (1.0 - s);
  if (uStillMe.z > 0.0) { float d = distance(p.xz, uStillMe.xy) + (n * 0.12); s *= smoothstep(uStillMe.z * 0.72, uStillMe.z, d); }
  return vec2(s, dust);
}
const vec3 STILL_BARE = vec3(0.47, 0.475, 0.49);
// a colour with the paint gone, keeping a little of its light and dark
vec3 stillPaint(vec3 c) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return STILL_BARE * (0.66 + 0.75 * sqrt(l)); }
// the sky, over what is still: unpainted board, with a torn top edge that never moves
vec3 stillSky(vec3 c, vec3 d) {
  if (uStill.w < 0.5) return c;
  vec2 a = normalize(d.xz + 1e-4);
  float n = (stNoise(a * 4.0 + 7.0) - 0.5) * 0.5 + (stNoise(a * 13.0 + 3.0) - 0.5) * 0.2 + (stNoise(a * 47.0 + d.y * 30.0) - 0.5) * 0.06;
  float top = uStill.z * (1.0 + n) * (1.0 - 0.22 * a.y), k = 1.0 - smoothstep(top * 0.9 - 0.012, top + 0.006, d.y);
  if (k <= 0.0) return c;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), brush = 0.96 + 0.08 * stNoise(vec2(atan(a.y, a.x) * 5.0, d.y * 90.0));
  return mix(c, vec3(0.93, 0.955, 1.0) * l * brush * (0.9 - 0.12 * smoothstep(0.0, top, d.y)), k * 0.97);
}`;

/** In look.js's surface code, before the light falls on it. */
export const STILL_SURFACE = /* glsl */`
{ vec2 st = lhdStill(cameraPosition + vHazeRay);
  if (st.x + st.y > 0.004) {
    float up = max((vec4(normal, 0.0) * viewMatrix).y, 0.0);
    vec3 bare = stillPaint(diffuseColor.rgb) * (0.92 + 0.2 * up);
    diffuseColor.rgb = mix(diffuseColor.rgb, bare, clamp(st.x + st.y * (0.16 + 0.42 * up), 0.0, 1.0));
    diffuseColor.rgb += 0.1 * st.x * (1.0 - st.x) * 4.0; // the rim itself is a shade paler
    roughnessFactor = mix(roughnessFactor, 1.0, st.x); metalnessFactor *= 1.0 - st.x; totalEmissiveRadiance *= 1.0 - st.x;
  } }`;
