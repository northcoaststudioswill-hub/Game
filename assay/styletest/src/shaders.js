// GLSL for the style test. Everything is drawn by these shaders; there are no textures.

// Shared by every world shader (fragment side).
export const COMMON = /* glsl */`
uniform float uTime, uGrime, uFogNear, uFogFar;
uniform vec3 uSun, uSunCol, uSky, uGround, uShadeTint, uFogCol, uMud;
float hash3(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash3(i), hash3(i+vec3(1,0,0)), f.x), mix(hash3(i+vec3(0,1,0)), hash3(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i+vec3(0,0,1)), hash3(i+vec3(1,0,1)), f.x), mix(hash3(i+vec3(0,1,1)), hash3(i+vec3(1,1,1)), f.x), f.y), f.z);
}
// Cloud shadows drifting over the valley: the big sky, seen from above.
float cloud(vec3 w){ return smoothstep(0.5, 0.64, noise3(vec3(w.x*0.035 + uTime*0.02, 0.5, w.z*0.035 + uTime*0.011))); }
vec3 fogMix(vec3 c, vec3 w){ float d = length(cameraPosition - w); return mix(c, uFogCol, smoothstep(uFogNear, uFogFar, d)*0.85); }
`;

// Toon material: stepped light, gold, grime, fury rim, telegraph rim.
export const TOON_V = /* glsl */`
uniform float uTime, uSwing;
varying vec3 vW; varying vec3 vN; varying vec3 vIC; varying vec2 vUv;
#ifdef VCOL
attribute vec3 aCol;
varying vec3 vVC;
#endif
void main(){
  vec3 p = position;
  vUv = uv;
  #ifdef CAPE
  // Cloth: hangs, flows back with speed, ripples at the hem.
  float k = 1.0 - uv.y, xu = uv.x * 2.0 - 1.0;
  p.x *= 1.0 + k * 0.5;
  p.z += xu * xu * (0.09 - k * 0.04);             // wraps round the back
  p.z += sin(xu * 9.0) * 0.014 * k;                // pleats
  p.z -= k * k * uSwing * 0.55 + k * 0.05;
  p.y += k * k * uSwing * 0.14;
  p.z += sin(k * 5.0 - uTime * 7.0 + p.x * 7.0) * 0.022 * k * (0.35 + uSwing);
  #endif
  #ifdef WAVE
  float k = uv.x;
  p.z += (sin(uv.x*6.0 - uTime*5.0 + modelMatrix[3][0]) * 0.10 + sin(uv.x*11.0 - uTime*7.3) * 0.03) * k;
  p.y += sin(uv.x*4.0 - uTime*3.0) * 0.04 * k;
  #endif
  vec4 w4 = vec4(p, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
  w4 = instanceMatrix * w4; n = mat3(instanceMatrix) * n;
  #endif
  w4 = modelMatrix * w4;
  vW = w4.xyz; vN = normalize(mat3(modelMatrix) * n);
  #ifdef USE_INSTANCING_COLOR
  vIC = instanceColor;
  #else
  vIC = vec3(1.0);
  #endif
  #ifdef VCOL
  vVC = aCol;
  #endif
  gl_Position = projectionMatrix * viewMatrix * w4;
}`;

export const TOON_F = /* glsl */`
uniform vec3 uColor, uRimCol, uHem;
uniform float uGold, uFury, uGrimeK, uEmit, uTele, uSpec, uSkin, uRimK;
varying vec3 vW; varying vec3 vN; varying vec3 vIC; varying vec2 vUv;
#ifdef VCOL
varying vec3 vVC;
#endif
void main(){
  vec3 base = uColor * vIC;
  float gk = uGold;
  #ifdef CAPE
  if (vUv.y < 0.03 + noise3(vec3(vUv.x * 13.0, 1.0, 0.0)) * 0.05) discard;
  if (vUv.y < 0.075) { base = uHem; gk = 0.55; }
  #endif
  #ifdef VCOL
  base *= vVC;
  #endif
  vec3 V = normalize(cameraPosition - vW);
  #ifdef FLAT
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW)));
  if (dot(N, V) < 0.0) N = -N;
  #else
  vec3 N = normalize(vN);
  #endif
  float ndl = dot(N, uSun);
  float band = ndl > 0.5 ? 1.0 : (ndl > 0.05 ? 0.74 : 0.5);
  band *= 1.0 - cloud(vW) * 0.3;

  // Grime climbs from the ground up, with speckle at every height.
  float g = 0.0;
  if (uGrimeK > 0.0) {
    float hf = clamp(vW.y / 1.7, 0.0, 1.0);
    float n = noise3(vW*6.0)*0.6 + noise3(vW*19.0)*0.4;
    g = smoothstep(0.0, 0.2, uGrime*1.25 - hf + (n-0.5)*0.55);
    g = max(g, step(0.86 - uGrime*0.12, noise3(vW*37.0)) * uGrime);
    g *= uGrimeK;
    base = mix(base, uMud, g*0.85);
  }

  vec3 amb = mix(uGround, uSky, N.y*0.5 + 0.5);
  vec3 shade = mix(uShadeTint, vec3(0.8, 0.46, 0.42), uSkin * 0.55);
  vec3 col = base * mix(shade, uSunCol, band) * 0.86 + base * amb * 0.22;
  float bloom = 0.0;
  vec3 Hs = normalize(uSun + V);
  float hs = step(0.965, dot(N, Hs)) * uSpec * (1.0 - g);
  col += hs * 0.3; bloom += hs * 0.12;

  // Gold reads as gold because it reflects a sky over a dark ground.
  if (gk > 0.0) {
    vec3 R = reflect(-V, N);
    float up = smoothstep(-0.05, 0.12, R.y);
    vec3 env = mix(uGround*0.55, uSky*0.9 + vec3(0.35, 0.3, 0.2), up);
    vec3 gcol = base * (0.45 + 0.55*band) * (0.55 + env*0.9);
    vec3 H = normalize(uSun + V);
    float sp = step(0.94, dot(N, H));
    gcol += sp * vec3(1.0, 0.94, 0.78) * 0.8;
    col = mix(col, gcol, gk * (1.0 - g*0.8));
    bloom = max(bloom, (sp*0.8 + 0.12) * gk * (1.0 - g));
  }

  // Fury is gold, on Kael himself.
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rim = smoothstep(0.5, 0.62, fr);
  col += mix(uSky, vec3(1.0), 0.45) * smoothstep(0.6, 0.78, fr) * 0.2 * uRimK * (1.0 - uFury);
  col = mix(col, vec3(1.0, 0.8, 0.36)*1.25, rim * uFury);
  col += vec3(1.0, 0.72, 0.25) * uFury * 0.06;
  bloom = max(bloom, rim * uFury);
  // A foe's wind-up shows as a rim in its House colour.
  col = mix(col, uRimCol*1.2, rim * uTele);
  bloom = max(bloom, rim * uTele * 0.6);

  col += base * uEmit; bloom = max(bloom, uEmit * 0.9);
  col = fogMix(col, vW);
  gl_FragColor = vec4(col, clamp(bloom, 0.0, 1.0));
}`;

// Inverted hull outline. Boxes push out along their corners so edges stay closed.
export const OUT_V = /* glsl */`
uniform float uThick, uBox;
void main(){
  vec3 n = uBox > 0.5 ? sign(position) : normalize(normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position + n * uThick, 1.0);
}`;
export const OUT_F = /* glsl */`
uniform vec3 uCol;
void main(){ gl_FragColor = vec4(uCol, 0.0); }`;

export const GRASS_V = /* glsl */`
uniform float uTime;
varying vec3 vW; varying vec3 vC; varying float vH;
void main(){
  vec3 p = position; float h = p.y;
  vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
  float gust = sin(uTime*0.9 + w.x*0.08 - w.z*0.05) * 0.5 + 0.5;
  float sway = sin(uTime*1.9 + w.x*0.45 + w.z*0.25) * (0.35 + gust*0.6) + sin(uTime*3.7 + w.x*1.7) * 0.12;
  w.x += sway * h * h * 0.22; w.z += sway * h * h * 0.12;
  vW = w.xyz; vH = h;
  vC = instanceColor;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const GRASS_F = /* glsl */`
varying vec3 vW; varying vec3 vC; varying float vH;
void main(){
  vec3 col = vC * mix(0.55, 1.1, vH) * mix(uShadeTint, uSunCol, 0.9);
  col *= 1.0 - cloud(vW) * 0.28;
  col = fogMix(col, vW);
  gl_FragColor = vec4(col, 0.0);
}`;

export const WATER_V = /* glsl */`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const WATER_F = /* glsl */`
varying vec3 vW;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float fres = pow(1.0 - max(V.y, 0.0), 3.0);
  vec3 col = vec3(0.24, 0.5, 0.52);
  float n = noise3(vec3(vW.x*0.35 - uTime*0.55, vW.z*1.2, uTime*0.25));
  col += step(0.74, n) * vec3(0.14, 0.16, 0.13);
  col = mix(col, uSky + 0.12, fres*0.6);
  float sp = step(0.9, noise3(vec3(vW.x*2.6 - uTime*1.2, vW.z*3.0, uTime*1.4)));
  col += sp * 0.45;
  col *= 1.0 - cloud(vW) * 0.25;
  col = fogMix(col, vW);
  gl_FragColor = vec4(col, 0.74 + sp*0.26);
}`;

export const SKY_V = /* glsl */`
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const SKY_F = /* glsl */`
varying vec3 vW;
void main(){
  vec3 d = normalize(vW - cameraPosition);
  float y = d.y;
  vec3 zen = vec3(0.32, 0.55, 0.82), hor = vec3(0.86, 0.9, 0.9), haze = uFogCol;
  vec3 col = mix(hor, zen, smoothstep(0.0, 0.55, y));
  col = mix(haze, col, smoothstep(-0.05, 0.12, y));
  float s = dot(d, uSun);
  col += vec3(1.0, 0.85, 0.6) * pow(max(s, 0.0), 40.0) * 0.4;
  float disc = smoothstep(0.9993, 0.9996, s);
  col = mix(col, vec3(1.0, 0.98, 0.92), disc);
  if (y > 0.0) {
    vec2 q = d.xz / (y + 0.12) * 1.4;
    float c = noise3(vec3(q.x + uTime*0.03, q.y, 1.0))*0.65 + noise3(vec3(q*2.3, 2.0))*0.35;
    float cl = smoothstep(0.55, 0.6, c) * smoothstep(0.0, 0.25, y);
    col = mix(col, vec3(1.0, 0.98, 0.95), cl * 0.9);
  }
  gl_FragColor = vec4(col, disc);
}`;

export const BLOB_V = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const BLOB_F = /* glsl */`
varying vec2 vUv;
void main(){ float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.17, 0.13, 0.1, (1.0 - smoothstep(0.35, 1.0, d)) * 0.4); }`;

export const SPARK_V = /* glsl */`
attribute float aLife;
uniform float uPx;
varying float vL;
void main(){ vL = aLife; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = (2.0 + 9.0*aLife) * uPx * 6.0 / -mv.z; gl_Position = projectionMatrix * mv; }`;
export const SPARK_F = /* glsl */`
varying float vL;
void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5 || vL <= 0.0) discard; gl_FragColor = vec4(vec3(1.0, 0.82, 0.45) * (0.6 + vL), vL); }`;

export const TRAIL_V = /* glsl */`
attribute float aA;
varying float vA;
void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const TRAIL_F = /* glsl */`
varying float vA;
void main(){ gl_FragColor = vec4(vec3(1.0, 0.95, 0.82), vA * 0.85); }`;

// The screen pass: bloom on gold only, the three looks, and impact frames.
export const POST_V = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const POST_F = /* glsl */`
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uTime, uBloom, uMode, uImpact, uPx, uVig, uFlash;
varying vec2 vUv;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 glow(vec2 uv){
  vec4 a = textureLod(tScene, uv, 2.0), b = textureLod(tScene, uv, 3.0), c = textureLod(tScene, uv, 4.0), d = textureLod(tScene, uv, 5.0);
  return a.rgb*a.a*0.35 + b.rgb*b.a*0.5 + c.rgb*c.a*0.6 + d.rgb*d.a*0.6;
}
// Chalk on soot. hard = 1 is the impact frame: inverted two-tone.
vec3 chalk(vec3 c, vec2 uv, float hard){
  vec2 p = gl_FragCoord.xy / uPx;
  float l = luma(c);
  vec2 px = 1.5 / uRes * uPx;
  float e = abs(luma(texture2D(tScene, uv + vec2(px.x, 0.0)).rgb) - luma(texture2D(tScene, uv - vec2(px.x, 0.0)).rgb))
          + abs(luma(texture2D(tScene, uv + vec2(0.0, px.y)).rgb) - luma(texture2D(tScene, uv - vec2(0.0, px.y)).rgb));
  float t1 = step(fract((p.x + p.y) / 6.0), 0.36);
  float t2 = step(fract((p.x - p.y) / 6.0), 0.36);
  float ink = l > 0.66 ? 1.0 : (l > 0.46 ? t1 : (l > 0.28 ? t1*t2 : 0.0));
  if (hard > 0.5) ink = 1.0 - step(0.5, l);
  ink = max(ink, step(0.22, e) * (1.0 - hard));
  float grain = step(0.22, h21(floor(p / 1.6) + floor(uTime * 12.0)));
  ink *= mix(1.0, grain, 0.3);
  float warm = smoothstep(0.18, 0.35, c.r - c.b) * step(0.45, c.r);
  vec3 o = mix(vec3(0.075, 0.065, 0.07), vec3(0.93, 0.9, 0.84), ink);
  return mix(o, vec3(1.0, 0.45, 0.22), warm * (hard > 0.5 ? 0.9 : 0.75));
}
void main(){
  vec4 t = texture2D(tScene, vUv);
  vec3 c = t.rgb;
  if (uBloom > 0.5) c += glow(vUv) * 0.9;
  if (uImpact > 0.5) {
    c = chalk(c, vUv, 1.0);
  } else if (uMode > 0.5 && uMode < 1.5) {
    c = chalk(c, vUv, 0.0);
  } else if (uMode > 1.5) {
    float l = luma(c);
    float gold = smoothstep(0.18, 0.36, c.r - c.b) * smoothstep(0.35, 0.6, l) * step(c.g * 0.97, c.r);
    vec3 w = vec3(l) * vec3(0.96, 0.98, 1.03) * 1.12 + 0.07;
    c = mix(w, c * 1.08, gold);
  } else {
    float l = luma(c);
    c = mix(vec3(l), c, 1.12) * vec3(1.035, 1.0, 0.95);
  }
  vec2 q = vUv - 0.5;
  c *= 1.0 - uVig * dot(q, q) * 1.6;
  c += (h21(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.03;
  c = mix(c, vec3(1.0, 0.97, 0.9), uFlash);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;
