// Two maps of the whole valley, seen from above, that the shaders read.
//  · roads: how far every spot is from the nearest road edge, in metres (negative on the road), so an edge is a clean curve however close you stand.
//  · lamps: how much lamplight falls there, and how high the ground is, so everything near a lamp or a lit window is really lit by it at night.
import * as THREE from 'three';

const SIZE = 520, RN = 1024, LN = 520;
const tex = (data, n, format) => { const t = new THREE.DataTexture(data, n, n, format, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const H16 = THREE.DataUtils.toHalfFloat, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

// ------------------------------------------------------------------ roads
const sd = new Float32Array(RN * RN).fill(6);
/** roads: [{ pts: [[x, z], …], half }]. Where two meet, the inside corners are eased round. */
export function bakeRoads(roads) {
  const k = SIZE / RN, one = new Float32Array(RN * RN), stamp = new Int32Array(RN * RN); let id = 0;
  for (const { pts, half } of roads) {
    id++; const touched = [], reach = half + 6;
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, az] = pts[s], [bx, bz] = pts[s + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-6;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach + SIZE / 2) / k)), i1 = Math.min(RN - 1, Math.ceil((Math.max(ax, bx) + reach + SIZE / 2) / k)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - reach + SIZE / 2) / k)), j1 = Math.min(RN - 1, Math.ceil((Math.max(az, bz) + reach + SIZE / 2) / k));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * k - SIZE / 2, z = (j + 0.5) * k - SIZE / 2, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = hyp(x - ax - dx * t, z - az - dz * t) - half, o = j * RN + i;
        if (stamp[o] !== id) { stamp[o] = id; one[o] = d; touched.push(o); } else if (d < one[o]) one[o] = d;
      }
    }
    const R = 2.6; for (const o of touched) { const a = sd[o], b = one[o], h = Math.max(R - Math.abs(a - b), 0) / R; sd[o] = Math.min(a, b) - h * h * R * 0.25; }
  }
  const half = new Uint16Array(RN * RN); for (let i = 0; i < half.length; i++) half[i] = H16(clamp(sd[i], -6, 6)); return tex(half, RN, THREE.RedFormat);
}
/** Metres from the edge of the nearest road: under nought is on it. */
export function roadEdge(x, z) { const fx = clamp((x + SIZE / 2) / SIZE * RN - 0.5, 0, RN - 1.001), fz = clamp((z + SIZE / 2) / SIZE * RN - 0.5, 0, RN - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, o = j * RN + i; return (sd[o] * (1 - u) + sd[o + 1] * u) * (1 - v) + (sd[o + RN] * (1 - u) + sd[o + RN + 1] * u) * v; }

// ------------------------------------------------------------------ lamps
const light = new Float32Array(LN * LN), both = new Uint16Array(LN * LN * 2), lampTex = tex(both, LN, THREE.RGFormat), lamps = new Map(); let dirty = false, wait = 0;
/** What every shader that takes lamplight shares. lampK: how much of it shows (nothing by day). */
export const LAMP = { lampMap: { value: lampTex }, lampK: { value: 0 } };
export const LAMP_GLSL = `uniform sampler2D lampMap; uniform float lampK;
vec3 wbLamp(vec3 wp){ if (lampK < 0.004 || abs(wp.x) > 258.0 || abs(wp.z) > 258.0) return vec3(0.0); vec2 L = texture2D(lampMap, wp.xz / 520.0 + 0.5).rg;
  float a = L.r * lampK * smoothstep(8.5, 1.5, wp.y - L.g); return vec3(1.0, 0.56, 0.23) * a + vec3(0.55, 0.12, 0.02) * a * a * 0.22; }
/** Moonlight takes the colour out of things: greens go to a soft blue-grey. */
vec3 wbMoon(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(c, l * vec3(0.86, 1.04, 1.34) + 0.008, lampK * 0.52); }
/** A surface under that light: its own colour, and a wash of the lamp's (so lit grass goes gold, not lime). */
vec3 wbLit(vec3 alb, vec3 wp){ vec3 L = wbLamp(wp); float lum = dot(alb, vec3(0.3, 0.59, 0.11)); return L * mix(alb, vec3(lum), 0.55) * 1.15; }`;
export function lampHeights(height) { for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) both[(j * LN + i) * 2 + 1] = H16(height(i + 0.5 - SIZE / 2, j + 0.5 - SIZE / 2)); dirty = true; }
/** A light at (x, z) that reaches r metres, k bright. The same key again moves or dims it; k 0 puts it out. */
export function lamp(key, x, z, r = 8, k = 1) { const o = lamps.get(key); if (o && o.x === x && o.z === z && o.r === r && Math.abs(o.k - k) < 0.04) return; if (o) splat(o, -1); if (k <= 0.01) lamps.delete(key); else { const n = { x, z, r, k }; lamps.set(key, n); splat(n, 1); } if (o || k > 0.01) dirty = true; }
function splat({ x, z, r, k }, s) {
  const i0 = Math.max(0, Math.floor(x - r + SIZE / 2)), i1 = Math.min(LN - 1, Math.ceil(x + r + SIZE / 2)), j0 = Math.max(0, Math.floor(z - r + SIZE / 2)), j1 = Math.min(LN - 1, Math.ceil(z + r + SIZE / 2));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = hyp(i + 0.5 - SIZE / 2 - x, j + 0.5 - SIZE / 2 - z) / r; if (d < 1) { const f = 1 - d * d; light[j * LN + i] += s * k * f * f * (0.45 + 0.55 / (1 + 14 * d * d)); } }
}
export function lampCount() { return lamps.size; }
/** Send any changes to the graphics card, a couple of times a second at most. */
export function updateLamps(dt, night) { LAMP.lampK.value = night; wait -= dt; if (!dirty || wait > 0) return; wait = 0.4; dirty = false; for (let i = 0; i < light.length; i++) both[i * 2] = H16(Math.min(2.2, Math.max(0, light[i]))); lampTex.needsUpdate = true; }

/** How wet everything is (0 dry, 1 soaked). It comes on with the rain and dries off slowly after it. */
export const WET = { wetK: { value: 0 }, wetT: { value: 0 }, rainK: { value: 0 } };
export function updateWet(dt, rain) { const w = WET.wetK; WET.rainK.value = rain; WET.wetT.value = (WET.wetT.value + dt) % 1000; w.value = rain > 0.05 ? Math.min(1, w.value + dt * 0.05 * (0.5 + rain)) : Math.max(0, w.value - dt * 0.011); }

// ------------------------------------------------------------------ seeing past things
/** The players each view is following: leaves and lampposts between them and the camera melt away. */
export const SEE = { seeA: { value: new THREE.Vector4(0, 0, 0, 0) }, seeB: { value: new THREE.Vector4(0, 0, 0, 0) } };
export const SEE_GLSL = `uniform vec4 seeA, seeB;
float wbSeen(vec3 wp, vec4 s){ if (s.w < 0.5) return 0.0; vec3 ab = s.xyz - cameraPosition; float L = length(ab), t = dot(wp - cameraPosition, ab) / (L * L); if (t < 0.0 || t > 1.0 - 0.9 / L) return 0.0; return smoothstep(1.25, 0.55, length(wp - cameraPosition - ab * t)); }
void wbSee(vec3 wp){ float h = max(wbSeen(wp, seeA), wbSeen(wp, seeB)); if (h > 0.01) { vec2 q = floor(gl_FragCoord.xy); float d = fract(52.9829189 * fract(dot(q, vec2(0.06711056, 0.00583715)))); if (d < h * 0.86) discard; } }`;
export function seePast(a, b) { for (const [u, p] of [[SEE.seeA, a], [SEE.seeB, b]]) if (p) u.value.set(p.x, p.y + 1.0, p.z, 1); else u.value.w = 0; }
