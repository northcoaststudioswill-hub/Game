/* RENDER: surfaces, made in code on the graphics card when the game starts: nothing to download, the same on every machine (whole-number
   chance, no sines). Height first; then the slope, the roughness and the grey from it. One picture each: slope xy, roughness, grey times its own
   small shadows. The grey is centred on a half. Real sizes: a brick is 215 by 65 mm. */
import * as THREE from 'three';
const HEAD = `precision highp float; precision highp int; varying vec2 u; uniform float N, M;
uint hu(uvec2 v, uint s){ uint h = v.x * 374761393u + v.y * 668265263u + s * 1274126177u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
float h(ivec2 v, int s){ return float(hu(uvec2(v), uint(s)) & 0xffffffu) / 16777216.; }
float vn(vec2 p, int per, int s){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec2 a = ivec2(i); ivec2 b = a + 1; ivec2 P = ivec2(per); a = ((a % P) + P) % P; b = ((b % P) + P) % P; return mix(mix(h(a, s), h(ivec2(b.x, a.y), s), f.x), mix(h(ivec2(a.x, b.y), s), h(b, s), f.x), f.y); }
float fbm(vec2 q, int per, int oct, int s){ float a = .5, r = 0., n = 0.; for (int i = 0; i < 6; i++) { if (i >= oct) break; r += a * vn(q * float(per), per, s + i); n += a; a *= .5; per *= 2; } return r / n; }
float sm(float a, float b, float x){ return smoothstep(a, b, x); }
/* x height in metres, y roughness, z small shadow, w grey */
`;
const MAKE = {
  /* 1.8 m: eight bricks by twenty-four courses. Burnt headers, chipped corners, soot, mortar washed out of the joints */
  brick: [1.8, `vec4 f(vec2 q){ float cy = q.y * 24., r = floor(cy), od = mod(r, 2.); bool hd = mod(r, 6.) == 5.; float n = hd ? 16. : 8., wd = hd ? .1125 : .225; float cx = q.x * n + (hd ? .25 : od * .5), c = mod(floor(cx), n); float wob = (fbm(q, 24, 3, 9) - .5) * .007; vec2 e = vec2(min(fract(cx), 1. - fract(cx)) * wd, min(fract(cy), 1. - fract(cy)) * .075) - .005 + wob; float d = min(e.x, e.y), id = h(ivec2(c, r), 4), chip = sm(.60, .72, fbm(q, 14, 4, 30)) * (1. - sm(.006, .022, d)), g = fbm(q, 128, 2, 12), k = sm(-.001, .006, d) * (1. - chip), wash = fbm(q, 9, 3, 71);
    float soot = .60 + .62 * fbm(q, 4, 5, 60), tone = (.66 + .55 * h(ivec2(c, r), 7)) * (id > .87 ? .45 : 1.) * soot * (.8 + .4 * g), eff = sm(.62, .78, fbm(q, 6, 4, 81)) * .35; float cc = mix(.60 * soot * (.8 + .4 * g), tone, k) + eff * (.5 + .5 * g); return vec4((k * (.72 + .18 * id + .16 * g) + (1. - k) * (.1 + .22 * g + .25 * wash)) * .011, mix(.93, .58 + .3 * g, k), mix(.42, 1., k), cc * .5); }`],
  /* 2.4 m of old asphalt: stones in tar, cracks filled once and opened again */
  road: [2.4, `vec4 f(vec2 q){ float st = vn(q * 180., 180, 3), s2 = vn(q * 96., 96, 8), n = fbm(q, 6, 5, 21), d = abs(fbm(q, 5, 5, 40) - .5), cr = (1. - sm(.001, .0055, d)) * sm(.48, .62, fbm(q, 3, 3, 88)), seal = (1. - sm(.010, .018, d)) * sm(.5, .6, fbm(q, 3, 3, 88)), low = fbm(q, 3, 4, 77), s = sm(.40, .72, st) * .7 + .3 * s2;
    float tone = (.40 + .75 * s + .35 * sm(.5, .8, low) + .25 * n) * (1. - .55 * cr) * mix(1., .55, seal); return vec4(.5 * s * (1. - seal * .7) * .0048 + n * .004 - cr * .002 + low * .004, mix(.55 + .38 * s, .35, seal), 1. - .7 * cr, tone * .5); }`],
  /* 1.8 m of paving: slabs 0.9 by 0.6, lipped where they have settled */
  pave: [1.8, `vec4 f(vec2 q){ float cy = q.y * 3., r = floor(cy), cx = q.x * 2. + mod(r, 2.) * .5, c = mod(floor(cx), 2.); vec2 a = vec2(fract(cx), fract(cy)); float w = (fbm(q, 20, 3, 9) - .5) * .008, e = min(min(a.x, 1. - a.x) * .9, min(a.y, 1. - a.y) * .6) - .005 + w, k = sm(0., .008, e), id = h(ivec2(c, r), 5), n = fbm(q, 8, 6, 51), g = fbm(q, 140, 2, 5), crk = (1. - sm(.001, .005, abs(fbm(q, 4, 5, 90 + int(c + r * 2.)) - .5))) * step(.55, h(ivec2(c, r), 6)); float gum = sm(.80, .84, vn(q * 26., 26, 61)) * .3;
    return vec4(k * (.008 + id * .0035 + n * .005 + g * .0014 + (a.x - .5) * .003 * (id - .5)) - crk * .003 * k, .52 + .36 * g, .32 + .68 * k, (.42 + .58 * k) * (.66 + .30 * id + .42 * n) * (.88 + .24 * g) * (1. - .4 * crk) * (1. - gum) * .52); }`],
  /* 1.2 m of granite setts: six across, ten along, worn round, tar and grit between */
  setts: [1.2, `vec4 f(vec2 q){ float cy = q.y * 10., r = floor(cy), cx = q.x * 6. + mod(r, 2.) * .5 + (h(ivec2(int(r), 3), 2) - .5) * .16; float c = mod(floor(cx), 6.); vec2 a = vec2(fract(cx), fract(cy)); float w = (fbm(q, 24, 3, 9) - .5) * .014, id = h(ivec2(c, r), 5), i2 = h(ivec2(c, r), 8); vec2 e = vec2(min(a.x, 1. - a.x) * .2, min(a.y, 1. - a.y) * .12) - .007 + w; float d = min(e.x, e.y), k = sm(0., .008, d), dome = 1. - pow(1. - clamp(d / .035, 0., 1.), 2.4), g = fbm(q, 128, 2, 5), n = fbm(q, 10, 4, 51);
    return vec4(k * (.004 + dome * .011 + id * .005 + (a.x - .5) * .005 * (i2 - .5) + (a.y - .5) * .004 * (id - .5)) + g * .0011, mix(.9, .40 + .3 * g, k), mix(.3, 1., k * (.6 + .4 * dome)), mix(.30 + .2 * g, (.62 + .42 * id + .3 * n) * (.85 + .3 * g), k) * .5); }`],
  /* 1.2 m of dressed stone or render: broad stains, pits */
  stone: [1.2, `vec4 f(vec2 q){ float n = fbm(q, 5, 6, 15), g = fbm(q, 110, 3, 19), pit = sm(.68, .8, fbm(q, 40, 3, 33)), st = fbm(q * vec2(1., 1.), 3, 4, 44); return vec4(n * .004 + g * .0018 - pit * .0024, .5 + .28 * n + .2 * g, 1. - .45 * pit, (.55 + .55 * n + .25 * st) * (.88 + .24 * g) * (1. - .3 * pit) * .5); }`],
  /* 1.2 m of painted iron: runs, blisters, a little rust that is only darker */
  iron: [1.2, `vec4 f(vec2 q){ float n = fbm(q, 6, 5, 15), g = fbm(q, 90, 3, 19), b = sm(.60, .70, fbm(q, 18, 4, 33)), sc = (1. - sm(0., .004, abs(fbm(q, 7, 3, 52) - .5))) * .5; return vec4(n * .0016 + g * .0005 - b * .0012 + sc * .0002, .30 + .22 * n + .38 * b, 1. - .2 * b, (.75 + .35 * n) * (1. - .42 * b) * (1. + .5 * sc) * .5); }`],
  /* 1.2 m of boards, eight across, the grain running along v */
  wood: [1.2, `vec4 f(vec2 q){ float cx = q.x * 8., c = floor(cx), a = fract(cx), e = min(a, 1. - a) * .15 - .003, k = sm(0., .005, e), id = h(ivec2(c, 3), 5); vec2 s = vec2(q.x, q.y); float w = fbm(vec2(q.x, q.y), 8, 3, 7) * .06, gr = vn(vec2((q.x + w) * 128., q.y * 4.), 128, 20 + int(c)), g2 = vn(vec2(q.x * 256., q.y * 16.), 256, 31), kn = sm(.86, .93, vn(q * vec2(16., 6.) , 48, 77)); return vec4(k * (.006 + id * .002 + gr * .0012 + g2 * .0005), .52 + .3 * gr, .3 + .7 * k, (.35 + .65 * k) * (.62 + .4 * id + .34 * gr + .12 * g2) * (1. - .45 * kn) * .55); }`],
  /* 0.9 m of corrugated sheet, ridges 75 mm apart, running along v */
  tin: [0.9, `vec4 f(vec2 q){ float a = q.x * 12. * 6.28318530718, r = sin(a) * .5 + .5, n = fbm(q, 7, 5, 15), b = sm(.55, .7, fbm(q, 9, 5, 33)), g = fbm(q, 90, 2, 19); return vec4(r * .013 + n * .001, .28 + .3 * n + .3 * b, .55 + .45 * r, (.7 + .4 * n) * (1. - .45 * b) * (.92 + .16 * g) * .5); }`],
  /* 1.6 m of tar and gravel */
  tar: [1.6, `vec4 f(vec2 q){ float s = vn(q * 90., 90, 3), s2 = vn(q * 170., 170, 8), n = fbm(q, 5, 5, 21), bare = sm(.55, .65, fbm(q, 4, 4, 60)); float st = sm(.35, .7, s) * (1. - bare); return vec4(st * .007 + s2 * .0012 + n * .006, mix(.75 + .2 * s2, .3, bare), .55 + .45 * st, (.38 + .5 * st * (.6 + .8 * s2) + .3 * n) * mix(1., .55, bare) * .58); }`],
  /* 0.16 m of wool: a twill, 1.25 mm to the thread, with the nap up */
  cloth: [0.16, `vec4 f(vec2 q){ vec2 p = q * 128.; float t = abs(fract((p.x + p.y) * .25) - .5) * 2., th = abs(fract(p.x * .5 + floor(p.y) * .25) - .5) * 2., n = fbm(q, 8, 4, 15), fz = fbm(q, 64, 2, 44); return vec4((t * .35 + th * .2 + fz * .8) * .00032 + n * .0005, .74 + .2 * fz, .8 + .2 * t, (.80 + .08 * t + .3 * (fz - .5) + .35 * n) * .5); }`],
  /* 0.3 m of leather, and of skin when it is small enough */
  leather: [0.3, `vec4 f(vec2 q){ float a = 1e9, b = 1e9; vec2 p = q * 60.; ivec2 c = ivec2(floor(p)); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 g = c + ivec2(x, y), w = ((g % 60) + 60) % 60; vec2 o = vec2(g) + vec2(h(w, 1), h(w, 2)) - p; float d = dot(o, o); if (d < a) { b = a; a = d; } else b = min(b, d); } float e = sm(0., .3, sqrt(b) - sqrt(a)), n = fbm(q, 6, 4, 15); return vec4(e * .0005 + n * .001, .42 + .2 * n + .15 * (1. - e), .75 + .25 * e, (.75 + .3 * n + .12 * e) * .5); }`]
};
export const METRES = Object.fromEntries(Object.entries(MAKE).map(([k, v]) => [k, v[0]]));
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/* kinds of texture, at this many pixels a side. aniso as the tier allows. Returns { brick: Texture, ... } */
export function makeTextures(gl, quad, size, aniso) {
  const out = {}, tmp = new THREE.WebGLRenderTarget(size, size, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); if (!gl.extensions.has('EXT_color_buffer_float')) tmp.texture.type = THREE.HalfFloatType;
  for (const k in MAKE) {
    const [metres, src] = MAKE[k], small = k === 'cloth' || k === 'leather' ? size / 2 : size, U = { N: { value: small }, M: { value: metres }, t: { value: tmp.texture } }; tmp.setSize(small, small);
    const a = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: VS, fragmentShader: HEAD + src + ' void main(){ gl_FragColor = f(u); gl_FragColor.x *= 100.; }' });
    const b = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform float N, M; void main(){ ivec2 c = ivec2(gl_FragCoord.xy), n = ivec2(int(N)); #define H(ax, ay) texelFetch(t, (c + ivec2(ax, ay) + n) % n, 0).x\n float d = 200. * M / N; vec2 s = vec2(H(1, 0) - H(-1, 0), H(0, 1) - H(0, -1)) / d; vec3 k = normalize(vec3(-s, 1.)); vec4 v = texelFetch(t, c, 0); gl_FragColor = vec4(k.xy * .5 + .5, clamp(v.y, 0., 1.), clamp(v.w * mix(.6, 1., v.z), 0., 1.)); }'.replace('; #define', ';\n#define') });
    const rt = new THREE.WebGLRenderTarget(small, small, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: aniso });
    quad(a, tmp); quad(b, rt); a.dispose(); b.dispose(); rt.texture.userData = { bytes: small * small * 4 * 1.34 }; out[k] = rt.texture; out[k].rt = rt;
  }
  tmp.dispose(); return out;
}
